import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/better-sqlite';
import { Comment } from './entities/comment.entity';
import { Card } from '../cards/entities/card.entity';
import { BoardMembership } from '../boards/entities/board-membership.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { CommentResponseDto } from './dto/comment-response.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly em: EntityManager) {}

  private async requireBoardMember(boardId: bigint, user: User): Promise<void> {
    if (user.role === UserRole.ADMIN) return;
    const membership = await this.em.findOne(BoardMembership, {
      board: { id: boardId },
      user: { id: user.id },
    });
    if (!membership) throw new ForbiddenException('Not a board member');
  }

  async createComment(
    boardId: bigint,
    cardId: bigint,
    dto: CreateCommentDto,
    user: User,
  ): Promise<CommentResponseDto> {
    await this.requireBoardMember(boardId, user);

    const card = await this.em.findOne(Card, { id: cardId, deletedAt: null });
    if (!card) throw new NotFoundException('Card not found');

    const comment = new Comment();
    comment.content = dto.content;
    comment.card = card;
    comment.author = user;

    await this.em.persistAndFlush(comment);
    return CommentResponseDto.fromEntity(comment);
  }

  async getComments(boardId: bigint, cardId: bigint, user: User): Promise<CommentResponseDto[]> {
    await this.requireBoardMember(boardId, user);

    const comments = await this.em.find(
      Comment,
      { card: { id: cardId }, deletedAt: null },
      { populate: ['author', 'card'], orderBy: { createdAt: 'DESC' } },
    );
    return comments.map((c) => CommentResponseDto.fromEntity(c));
  }

  async updateComment(
    boardId: bigint,
    commentId: bigint,
    dto: UpdateCommentDto,
    user: User,
  ): Promise<CommentResponseDto> {
    await this.requireBoardMember(boardId, user);

    const comment = await this.em.findOne(
      Comment,
      { id: commentId, deletedAt: null },
      { populate: ['author', 'card'] },
    );
    if (!comment) throw new NotFoundException('Comment not found');

    if (user.role !== UserRole.ADMIN && comment.author.id !== user.id) {
      throw new ForbiddenException('Not comment author');
    }

    comment.content = dto.content;
    await this.em.flush();
    return CommentResponseDto.fromEntity(comment);
  }

  async deleteComment(boardId: bigint, commentId: bigint, user: User): Promise<void> {
    await this.requireBoardMember(boardId, user);

    const comment = await this.em.findOne(
      Comment,
      { id: commentId, deletedAt: null },
      { populate: ['author'] },
    );
    if (!comment) throw new NotFoundException('Comment not found');

    if (user.role !== UserRole.ADMIN && comment.author.id !== user.id) {
      throw new ForbiddenException('Not comment author');
    }

    comment.deletedAt = new Date();
    await this.em.flush();
  }
}
