import { Card } from '../entities/card.entity';

export class CardResponseDto {
  id: string;
  title: string;
  description?: string;
  position: number;
  listId: string;
  assigneeId?: string;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(card: Card): CardResponseDto {
    const dto = new CardResponseDto();
    dto.id = card.id.toString();
    dto.title = card.title;
    dto.description = card.description;
    dto.position = card.position;
    dto.listId = card.list.id.toString();
    dto.assigneeId = card.assignee?.id.toString();
    dto.createdAt = card.createdAt;
    dto.updatedAt = card.updatedAt;
    return dto;
  }
}

export class CardDetailDto extends CardResponseDto {
  boardId: string;
}
