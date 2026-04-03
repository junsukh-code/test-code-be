import { Board } from '../entities/board.entity';
import { UserResponseDto } from '../../users/dto/user-response.dto';
export declare class BoardResponseDto {
    id: string;
    title: string;
    description?: string;
    ownerId: string;
    workspaceId: string;
    createdAt: Date;
    updatedAt: Date;
    static fromEntity(board: Board): BoardResponseDto;
}
export declare class CardInBoardDto {
    id: string;
    title: string;
    description?: string;
    position: number;
    assigneeId?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare class ListInBoardDto {
    id: string;
    title: string;
    position: number;
    cards: CardInBoardDto[];
    createdAt: Date;
    updatedAt: Date;
}
export declare class BoardDetailDto extends BoardResponseDto {
    members: UserResponseDto[];
    lists: ListInBoardDto[];
}
