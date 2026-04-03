import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/better-sqlite';
import { List } from './entities/list.entity';
import { Card } from '../cards/entities/card.entity';
import { Board } from '../boards/entities/board.entity';
import { BoardMembership } from '../boards/entities/board-membership.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { ListResponseDto } from './dto/list-response.dto';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';

@Injectable()
export class ListsService {
  constructor(private readonly em: EntityManager) {}

  private async requireBoardMemberOrAdmin(boardId: bigint, user: User): Promise<Board> {
    const board = await this.em.findOne(Board, { id: boardId }, { filters: ['notDeleted'] });
    if (!board) throw new NotFoundException('Board not found');

    if (user.role === UserRole.ADMIN) return board;

    const membership = await this.em.findOne(BoardMembership, {
      board: { id: boardId },
      user: { id: user.id },
    });
    if (!membership) throw new ForbiddenException('Not a board member');
    return board;
  }

  async createList(boardId: bigint, dto: CreateListDto, user: User): Promise<ListResponseDto> {
    const board = await this.requireBoardMemberOrAdmin(boardId, user);

    const lists = await this.em.find(List, { board: { id: boardId }, deletedAt: null });
    const maxPos = lists.reduce((max, l) => (l.position > max ? l.position : max), 0);
    const position = maxPos + 1000;

    const list = new List();
    list.title = dto.title;
    list.position = position;
    list.board = board;

    await this.em.persistAndFlush(list);
    return ListResponseDto.fromEntity(list);
  }

  async updateList(boardId: bigint, listId: bigint, dto: UpdateListDto, user: User): Promise<ListResponseDto> {
    await this.requireBoardMemberOrAdmin(boardId, user);

    const list = await this.em.findOne(List, { id: listId, board: { id: boardId }, deletedAt: null });
    if (!list) throw new NotFoundException('List not found');

    if (dto.title !== undefined) list.title = dto.title;
    await this.em.flush();

    return ListResponseDto.fromEntity(list);
  }

  async deleteList(boardId: bigint, listId: bigint, user: User): Promise<void> {
    await this.requireBoardMemberOrAdmin(boardId, user);

    const list = await this.em.findOne(List, { id: listId, board: { id: boardId }, deletedAt: null });
    if (!list) throw new NotFoundException('List not found');

    const now = new Date();
    await this.em.transactional(async (em) => {
      const cards = await em.find(Card, { list: { id: listId }, deletedAt: null });
      for (const card of cards) {
        card.deletedAt = now;
      }
      list.deletedAt = now;
    });
  }

  async reorderList(boardId: bigint, listId: bigint, position: number, user: User): Promise<ListResponseDto> {
    await this.requireBoardMemberOrAdmin(boardId, user);

    const list = await this.em.findOne(List, { id: listId, board: { id: boardId }, deletedAt: null });
    if (!list) throw new NotFoundException('List not found');

    list.position = position;
    await this.em.flush();

    return ListResponseDto.fromEntity(list);
  }
}
