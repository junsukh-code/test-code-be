import { Comment } from '../entities/comment.entity';
export declare class CommentResponseDto {
    id: string;
    content: string;
    cardId: string;
    authorId: string;
    createdAt: Date;
    updatedAt: Date;
    static fromEntity(comment: Comment): CommentResponseDto;
}
