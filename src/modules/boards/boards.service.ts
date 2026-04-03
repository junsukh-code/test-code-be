import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/better-sqlite';
import { Board } from './entities/board.entity';
import { BoardMembership } from './entities/board-membership.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { Workspace } from '../workspaces/entities/workspace.entity';
import { WorkspaceMembership } from '../workspaces/entities/workspace-membership.entity';
import { List } from '../lists/entities/list.entity';
import { Card } from '../cards/entities/card.entity';
import { BoardResponseDto, BoardDetailDto, ListInBoardDto, CardInBoardDto } from './dto/board-response.dto';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';

@Injectable()
export class BoardsService {
  constructor(private readonly em: EntityManager) {}

  private async isBoardMember(boardId: bigint, userId: bigint): Promise<boolean> {
    const membership = await this.em.findOne(BoardMembership, {
      board: { id: boardId },
      user: { id: userId },
    });
    return !!membership;
  }

  private async requireMemberOrAdmin(boardId: bigint, user: User): Promise<void> {
    if (user.role === UserRole.ADMIN) return;
    const isMember = await this.isBoardMember(boardId, user.id);
    if (!isMember) throw new ForbiddenException('Not a board member');
  }

  private async requireOwnerOrAdmin(board: Board, user: User): Promise<void> {
    if (user.role === UserRole.ADMIN) return;
    if (board.owner.id !== user.id) throw new ForbiddenException('Not board owner');
  }

  private async requireWorkspaceMember(workspaceId: bigint, userId: bigint): Promise<void> {
    const wsMembership = await this.em.findOne(WorkspaceMembership, {
      workspace: { id: workspaceId },
      user: { id: userId },
    });
    if (!wsMembership) throw new ForbiddenException('Not a workspace member');
  }

  async findBoardById(id: bigint): Promise<Board> {
    const board = await this.em.findOne(
      Board,
      { id },
      { populate: ['owner', 'workspace'], filters: ['notDeleted'] },
    );
    if (!board) throw new NotFoundException('Board not found');
    return board;
  }

  async createBoard(dto: CreateBoardDto, owner: User): Promise<BoardResponseDto> {
    const workspaceId = BigInt(dto.workspaceId);

    const workspace = await this.em.findOne(Workspace, { id: workspaceId }, { filters: ['notDeleted'] });
    if (!workspace) throw new NotFoundException('Workspace not found');

    // Must be workspace member to create a board
    if (owner.role !== UserRole.ADMIN) {
      await this.requireWorkspaceMember(workspaceId, owner.id);
    }

    const board = new Board();
    board.title = dto.title;
    if (dto.description) board.description = dto.description;
    board.owner = owner;
    board.workspace = workspace;

    const membership = new BoardMembership();
    membership.board = board;
    membership.user = owner;

    await this.em.transactional(async (em) => {
      em.persist(board);
      em.persist(membership);
    });

    return BoardResponseDto.fromEntity(board);
  }

  async listBoards(
    user: User,
    page: number,
    limit: number,
    workspaceId?: bigint,
  ): Promise<{ data: BoardResponseDto[]; meta: object }> {
    const offset = (page - 1) * limit;
    let boards: Board[];
    let total: number;

    if (user.role === UserRole.ADMIN) {
      const where: Record<string, unknown> = { deletedAt: null };
      if (workspaceId) where['workspace'] = { id: workspaceId };

      [boards, total] = await this.em.findAndCount(
        Board,
        where,
        { populate: ['owner', 'workspace'], limit, offset, orderBy: { createdAt: 'DESC' } },
      );
    } else {
      const memberships = await this.em.find(BoardMembership, {
        user: { id: user.id },
      }, { populate: ['board', 'board.owner', 'board.workspace'] });

      let allBoards = memberships
        .map((m) => m.board)
        .filter((b) => !b.deletedAt);

      if (workspaceId) {
        allBoards = allBoards.filter((b) => b.workspace.id === workspaceId);
      }

      total = allBoards.length;
      boards = allBoards.slice(offset, offset + limit);
    }

    return {
      data: boards.map((b) => BoardResponseDto.fromEntity(b)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getBoardDetail(id: bigint, user: User): Promise<BoardDetailDto> {
    await this.requireMemberOrAdmin(id, user);

    const board = await this.findBoardById(id);

    const memberships = await this.em.find(
      BoardMembership,
      { board: { id } },
      { populate: ['user'] },
    );

    const lists = await this.em.find(
      List,
      { board: { id }, deletedAt: null },
      { orderBy: { position: 'ASC' } },
    );

    const listIds = lists.map((l) => l.id);
    const cards = listIds.length
      ? await this.em.find(
          Card,
          { list: { id: { $in: listIds } }, deletedAt: null },
          { populate: ['assignee'], orderBy: { position: 'ASC' } },
        )
      : [];

    const cardsByListId = new Map<bigint, Card[]>();
    for (const card of cards) {
      const listId = card.list.id;
      if (!cardsByListId.has(listId)) cardsByListId.set(listId, []);
      cardsByListId.get(listId)!.push(card);
    }

    const detail = new BoardDetailDto();
    Object.assign(detail, BoardResponseDto.fromEntity(board));
    detail.members = memberships.map((m) => UserResponseDto.fromEntity(m.user));
    detail.lists = lists.map((list): ListInBoardDto => {
      const listCards = cardsByListId.get(list.id) ?? [];
      return {
        id: list.id.toString(),
        title: list.title,
        position: list.position,
        createdAt: list.createdAt,
        updatedAt: list.updatedAt,
        cards: listCards.map((card): CardInBoardDto => ({
          id: card.id.toString(),
          title: card.title,
          description: card.description,
          position: card.position,
          assigneeId: card.assignee?.id.toString(),
          createdAt: card.createdAt,
          updatedAt: card.updatedAt,
        })),
      };
    });

    return detail;
  }

  async updateBoard(id: bigint, dto: UpdateBoardDto, user: User): Promise<BoardResponseDto> {
    const board = await this.findBoardById(id);
    await this.requireOwnerOrAdmin(board, user);

    if (dto.title !== undefined) board.title = dto.title;
    if (dto.description !== undefined) board.description = dto.description;
    await this.em.flush();

    return BoardResponseDto.fromEntity(board);
  }

  async deleteBoard(id: bigint, user: User): Promise<void> {
    const board = await this.findBoardById(id);
    await this.requireOwnerOrAdmin(board, user);

    board.deletedAt = new Date();
    await this.em.flush();
  }

  async addMember(boardId: bigint, userId: bigint, actor: User): Promise<{ user: UserResponseDto; addedAt: Date }> {
    const board = await this.findBoardById(boardId);
    await this.requireOwnerOrAdmin(board, actor);

    const targetUser = await this.em.findOne(User, { id: userId }, { filters: ['notDeleted'] });
    if (!targetUser) throw new NotFoundException('User not found');

    const existing = await this.em.findOne(BoardMembership, {
      board: { id: boardId },
      user: { id: userId },
    });
    if (existing) throw new ConflictException('User is already a member');

    const membership = new BoardMembership();
    membership.board = board;
    membership.user = targetUser;
    await this.em.persistAndFlush(membership);

    return {
      user: UserResponseDto.fromEntity(targetUser),
      addedAt: membership.createdAt,
    };
  }

  async removeMember(boardId: bigint, userId: bigint, actor: User): Promise<void> {
    const board = await this.findBoardById(boardId);
    await this.requireOwnerOrAdmin(board, actor);

    const membership = await this.em.findOne(BoardMembership, {
      board: { id: boardId },
      user: { id: userId },
    });
    if (!membership) throw new NotFoundException('Membership not found');

    await this.em.removeAndFlush(membership);
  }

  async getMembers(boardId: bigint, actor: User): Promise<UserResponseDto[]> {
    await this.requireMemberOrAdmin(boardId, actor);

    const memberships = await this.em.find(
      BoardMembership,
      { board: { id: boardId } },
      { populate: ['user'] },
    );

    return memberships.map((m) => UserResponseDto.fromEntity(m.user));
  }
}
