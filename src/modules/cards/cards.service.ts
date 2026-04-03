import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/better-sqlite';
import { Card } from './entities/card.entity';
import { List } from '../lists/entities/list.entity';
import { Board } from '../boards/entities/board.entity';
import { BoardMembership } from '../boards/entities/board-membership.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { CardResponseDto, CardDetailDto } from './dto/card-response.dto';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';

@Injectable()
export class CardsService {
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

  private async getListInBoard(listId: bigint, boardId: bigint): Promise<List> {
    const list = await this.em.findOne(List, {
      id: listId,
      board: { id: boardId },
      deletedAt: null,
    });
    if (!list) throw new NotFoundException('List not found');
    return list;
  }

  async createCard(boardId: bigint, listId: bigint, dto: CreateCardDto, user: User): Promise<CardResponseDto> {
    await this.requireBoardMemberOrAdmin(boardId, user);
    const list = await this.getListInBoard(listId, boardId);

    const cards = await this.em.find(Card, { list: { id: listId }, deletedAt: null });
    const maxPos = cards.reduce((max, c) => (c.position > max ? c.position : max), 0);
    const position = maxPos + 1000;

    let assignee: User | undefined;
    if (dto.assigneeId) {
      const found = await this.em.findOne(User, { id: BigInt(dto.assigneeId) }, { filters: ['notDeleted'] });
      if (!found) throw new NotFoundException('Assignee not found');
      assignee = found;
    }

    const card = new Card();
    card.title = dto.title;
    if (dto.description) card.description = dto.description;
    card.position = position;
    card.list = list;
    if (assignee) card.assignee = assignee;

    await this.em.persistAndFlush(card);
    return CardResponseDto.fromEntity(card);
  }

  async getCard(boardId: bigint, cardId: bigint, user: User): Promise<CardDetailDto> {
    const board = await this.requireBoardMemberOrAdmin(boardId, user);
    const card = await this.em.findOne(
      Card,
      { id: cardId, deletedAt: null },
      { populate: ['list', 'assignee'] },
    );
    if (!card) throw new NotFoundException('Card not found');

    const detail = new CardDetailDto();
    Object.assign(detail, CardResponseDto.fromEntity(card));
    detail.boardId = board.id.toString();
    return detail;
  }

  async updateCard(boardId: bigint, cardId: bigint, dto: UpdateCardDto, user: User): Promise<CardResponseDto> {
    await this.requireBoardMemberOrAdmin(boardId, user);

    const card = await this.em.findOne(
      Card,
      { id: cardId, deletedAt: null },
      { populate: ['list', 'assignee'] },
    );
    if (!card) throw new NotFoundException('Card not found');

    if (dto.title !== undefined) card.title = dto.title;
    if (dto.description !== undefined) card.description = dto.description;

    if (dto.assigneeId !== undefined) {
      if (dto.assigneeId === null || dto.assigneeId === '') {
        card.assignee = undefined;
      } else {
        const assignee = await this.em.findOne(User, { id: BigInt(dto.assigneeId) }, { filters: ['notDeleted'] });
        if (!assignee) throw new NotFoundException('Assignee not found');
        card.assignee = assignee;
      }
    }

    await this.em.flush();
    return CardResponseDto.fromEntity(card);
  }

  async deleteCard(boardId: bigint, cardId: bigint, user: User): Promise<void> {
    await this.requireBoardMemberOrAdmin(boardId, user);

    const card = await this.em.findOne(Card, { id: cardId, deletedAt: null });
    if (!card) throw new NotFoundException('Card not found');

    card.deletedAt = new Date();
    await this.em.flush();
  }

  async moveCard(boardId: bigint, cardId: bigint, listId: bigint, position: number, user: User): Promise<CardResponseDto> {
    await this.requireBoardMemberOrAdmin(boardId, user);

    const card = await this.em.findOne(
      Card,
      { id: cardId, deletedAt: null },
      { populate: ['list', 'assignee'] },
    );
    if (!card) throw new NotFoundException('Card not found');

    const targetList = await this.getListInBoard(listId, boardId);

    await this.em.transactional(async (em) => {
      card.list = targetList;
      card.position = position;
      em.persist(card);
    });

    return CardResponseDto.fromEntity(card);
  }
}
