import { List } from '../entities/list.entity';
export declare class ListResponseDto {
    id: string;
    title: string;
    position: number;
    boardId: string;
    createdAt: Date;
    updatedAt: Date;
    static fromEntity(list: List): ListResponseDto;
}
