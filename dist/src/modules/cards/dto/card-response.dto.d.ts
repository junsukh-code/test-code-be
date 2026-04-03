import { Card } from '../entities/card.entity';
export declare class CardResponseDto {
    id: string;
    title: string;
    description?: string;
    position: number;
    listId: string;
    assigneeId?: string;
    createdAt: Date;
    updatedAt: Date;
    static fromEntity(card: Card): CardResponseDto;
}
export declare class CardDetailDto extends CardResponseDto {
    boardId: string;
}
