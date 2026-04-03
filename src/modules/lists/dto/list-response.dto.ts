import { List } from '../entities/list.entity';

export class ListResponseDto {
  id: string;
  title: string;
  position: number;
  boardId: string;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(list: List): ListResponseDto {
    const dto = new ListResponseDto();
    dto.id = list.id.toString();
    dto.title = list.title;
    dto.position = list.position;
    dto.boardId = list.board.id.toString();
    dto.createdAt = list.createdAt;
    dto.updatedAt = list.updatedAt;
    return dto;
  }
}
