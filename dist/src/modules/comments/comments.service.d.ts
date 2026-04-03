import { EntityManager } from '@mikro-orm/better-sqlite';
import { User } from '../users/entities/user.entity';
import { CommentResponseDto } from './dto/comment-response.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
export declare class CommentsService {
    private readonly em;
    constructor(em: EntityManager);
    private requireBoardMember;
    createComment(boardId: bigint, cardId: bigint, dto: CreateCommentDto, user: User): Promise<CommentResponseDto>;
    getComments(boardId: bigint, cardId: bigint, user: User): Promise<CommentResponseDto[]>;
    updateComment(boardId: bigint, commentId: bigint, dto: UpdateCommentDto, user: User): Promise<CommentResponseDto>;
    deleteComment(boardId: bigint, commentId: bigint, user: User): Promise<void>;
}
