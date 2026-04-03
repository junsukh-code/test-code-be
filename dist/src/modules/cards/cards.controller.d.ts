import { CardsService } from './cards.service';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';
import { MoveCardDto } from './dto/move-card.dto';
import { User } from '../users/entities/user.entity';
export declare class CardsController {
    private readonly cardsService;
    constructor(cardsService: CardsService);
    createCard(boardId: string, listId: string, dto: CreateCardDto, user: User): Promise<import("./dto/card-response.dto").CardResponseDto>;
    getCard(boardId: string, id: string, user: User): Promise<import("./dto/card-response.dto").CardDetailDto>;
    updateCard(boardId: string, id: string, dto: UpdateCardDto, user: User): Promise<import("./dto/card-response.dto").CardResponseDto>;
    deleteCard(boardId: string, id: string, user: User): Promise<void>;
    moveCard(boardId: string, id: string, dto: MoveCardDto, user: User): Promise<import("./dto/card-response.dto").CardResponseDto>;
}
