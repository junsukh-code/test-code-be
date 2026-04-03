import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ListsService } from './lists.service';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';
import { ReorderListDto } from './dto/reorder-list.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller({ path: 'boards/:boardId/lists', version: '1' })
export class ListsController {
  constructor(private readonly listsService: ListsService) {}

  @Post()
  createList(
    @Param('boardId') boardId: string,
    @Body() dto: CreateListDto,
    @CurrentUser() user: User,
  ) {
    return this.listsService.createList(BigInt(boardId), dto, user);
  }

  @Patch(':id')
  updateList(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @Body() dto: UpdateListDto,
    @CurrentUser() user: User,
  ) {
    return this.listsService.updateList(BigInt(boardId), BigInt(id), dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteList(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.listsService.deleteList(BigInt(boardId), BigInt(id), user);
  }

  @Patch(':id/reorder')
  reorderList(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @Body() dto: ReorderListDto,
    @CurrentUser() user: User,
  ) {
    return this.listsService.reorderList(BigInt(boardId), BigInt(id), dto.position, user);
  }
}
