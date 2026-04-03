import { Comment } from '../entities/comment.entity';

export class CommentResponseDto {
  id: string;
  content: string;
  cardId: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(comment: Comment): CommentResponseDto {
    const dto = new CommentResponseDto();
    dto.id = comment.id.toString();
    dto.content = comment.content;
    dto.cardId = comment.card.id.toString();
    dto.authorId = comment.author.id.toString();
    dto.createdAt = comment.createdAt;
    dto.updatedAt = comment.updatedAt;
    return dto;
  }
}
