import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { User } from '../users/entities/user.entity';
export declare class CommentsController {
    private readonly commentsService;
    constructor(commentsService: CommentsService);
    createComment(boardId: string, cardId: string, dto: CreateCommentDto, user: User): Promise<import("./dto/comment-response.dto").CommentResponseDto>;
    getComments(boardId: string, cardId: string, user: User): Promise<import("./dto/comment-response.dto").CommentResponseDto[]>;
    updateComment(boardId: string, id: string, dto: UpdateCommentDto, user: User): Promise<import("./dto/comment-response.dto").CommentResponseDto>;
    deleteComment(boardId: string, id: string, user: User): Promise<void>;
}
