import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller({ path: 'boards/:boardId', version: '1' })
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post('cards/:cardId/comments')
  createComment(
    @Param('boardId') boardId: string,
    @Param('cardId') cardId: string,
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: User,
  ) {
    return this.commentsService.createComment(BigInt(boardId), BigInt(cardId), dto, user);
  }

  @Get('cards/:cardId/comments')
  getComments(
    @Param('boardId') boardId: string,
    @Param('cardId') cardId: string,
    @CurrentUser() user: User,
  ) {
    return this.commentsService.getComments(BigInt(boardId), BigInt(cardId), user);
  }

  @Patch('comments/:id')
  updateComment(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @Body() dto: UpdateCommentDto,
    @CurrentUser() user: User,
  ) {
    return this.commentsService.updateComment(BigInt(boardId), BigInt(id), dto, user);
  }

  @Delete('comments/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteComment(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.commentsService.deleteComment(BigInt(boardId), BigInt(id), user);
  }
}
