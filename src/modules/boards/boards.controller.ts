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
  Query,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { BoardsService } from './boards.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller({ path: 'boards', version: '1' })
export class BoardsController {
  constructor(private readonly boardsService: BoardsService) {}

  @Post()
  createBoard(@Body() dto: CreateBoardDto, @CurrentUser() user: User) {
    return this.boardsService.createBoard(dto, user);
  }

  @Get()
  listBoards(
    @CurrentUser() user: User,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('workspaceId') workspaceId?: string,
  ) {
    return this.boardsService.listBoards(user, page, limit, workspaceId ? BigInt(workspaceId) : undefined);
  }

  @Get(':id')
  getBoardDetail(@Param('id') id: string, @CurrentUser() user: User) {
    return this.boardsService.getBoardDetail(BigInt(id), user);
  }

  @Patch(':id')
  updateBoard(
    @Param('id') id: string,
    @Body() dto: UpdateBoardDto,
    @CurrentUser() user: User,
  ) {
    return this.boardsService.updateBoard(BigInt(id), dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteBoard(@Param('id') id: string, @CurrentUser() user: User) {
    return this.boardsService.deleteBoard(BigInt(id), user);
  }

  @Post(':boardId/members')
  addMember(
    @Param('boardId') boardId: string,
    @Body() dto: AddMemberDto,
    @CurrentUser() user: User,
  ) {
    return this.boardsService.addMember(BigInt(boardId), BigInt(dto.userId), user);
  }

  @Delete(':boardId/members/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeMember(
    @Param('boardId') boardId: string,
    @Param('userId') userId: string,
    @CurrentUser() user: User,
  ) {
    return this.boardsService.removeMember(BigInt(boardId), BigInt(userId), user);
  }

  @Get(':boardId/members')
  getMembers(@Param('boardId') boardId: string, @CurrentUser() user: User) {
    return this.boardsService.getMembers(BigInt(boardId), user);
  }
}
