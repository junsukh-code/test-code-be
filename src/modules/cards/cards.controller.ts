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
import { CardsService } from './cards.service';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';
import { MoveCardDto } from './dto/move-card.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller({ path: 'boards/:boardId', version: '1' })
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Post('lists/:listId/cards')
  createCard(
    @Param('boardId') boardId: string,
    @Param('listId') listId: string,
    @Body() dto: CreateCardDto,
    @CurrentUser() user: User,
  ) {
    return this.cardsService.createCard(BigInt(boardId), BigInt(listId), dto, user);
  }

  @Get('cards/:id')
  getCard(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.cardsService.getCard(BigInt(boardId), BigInt(id), user);
  }

  @Patch('cards/:id')
  updateCard(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @Body() dto: UpdateCardDto,
    @CurrentUser() user: User,
  ) {
    return this.cardsService.updateCard(BigInt(boardId), BigInt(id), dto, user);
  }

  @Delete('cards/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteCard(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.cardsService.deleteCard(BigInt(boardId), BigInt(id), user);
  }

  @Patch('cards/:id/move')
  moveCard(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @Body() dto: MoveCardDto,
    @CurrentUser() user: User,
  ) {
    return this.cardsService.moveCard(BigInt(boardId), BigInt(id), BigInt(dto.listId), dto.position, user);
  }
}
