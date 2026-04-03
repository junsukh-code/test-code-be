import { Board } from '../entities/board.entity';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export class BoardResponseDto {
  id: string;
  title: string;
  description?: string;
  ownerId: string;
  workspaceId: string;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(board: Board): BoardResponseDto {
    const dto = new BoardResponseDto();
    dto.id = board.id.toString();
    dto.title = board.title;
    dto.description = board.description;
    dto.ownerId = board.owner.id.toString();
    dto.workspaceId = board.workspace.id.toString();
    dto.createdAt = board.createdAt;
    dto.updatedAt = board.updatedAt;
    return dto;
  }
}

export class CardInBoardDto {
  id: string;
  title: string;
  description?: string;
  position: number;
  assigneeId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class ListInBoardDto {
  id: string;
  title: string;
  position: number;
  cards: CardInBoardDto[];
  createdAt: Date;
  updatedAt: Date;
}

export class BoardDetailDto extends BoardResponseDto {
  members: UserResponseDto[];
  lists: ListInBoardDto[];
}
