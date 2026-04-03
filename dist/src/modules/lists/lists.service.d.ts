import { EntityManager } from '@mikro-orm/better-sqlite';
import { User } from '../users/entities/user.entity';
import { ListResponseDto } from './dto/list-response.dto';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';
export declare class ListsService {
    private readonly em;
    constructor(em: EntityManager);
    private requireBoardMemberOrAdmin;
    createList(boardId: bigint, dto: CreateListDto, user: User): Promise<ListResponseDto>;
    updateList(boardId: bigint, listId: bigint, dto: UpdateListDto, user: User): Promise<ListResponseDto>;
    deleteList(boardId: bigint, listId: bigint, user: User): Promise<void>;
    reorderList(boardId: bigint, listId: bigint, position: number, user: User): Promise<ListResponseDto>;
}
