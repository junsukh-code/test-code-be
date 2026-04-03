import { EntityManager } from '@mikro-orm/better-sqlite';
import { User } from '../users/entities/user.entity';
import { CardResponseDto, CardDetailDto } from './dto/card-response.dto';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';
export declare class CardsService {
    private readonly em;
    constructor(em: EntityManager);
    private requireBoardMemberOrAdmin;
    private getListInBoard;
    createCard(boardId: bigint, listId: bigint, dto: CreateCardDto, user: User): Promise<CardResponseDto>;
    getCard(boardId: bigint, cardId: bigint, user: User): Promise<CardDetailDto>;
    updateCard(boardId: bigint, cardId: bigint, dto: UpdateCardDto, user: User): Promise<CardResponseDto>;
    deleteCard(boardId: bigint, cardId: bigint, user: User): Promise<void>;
    moveCard(boardId: bigint, cardId: bigint, listId: bigint, position: number, user: User): Promise<CardResponseDto>;
}
