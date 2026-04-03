import { ListsService } from './lists.service';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';
import { ReorderListDto } from './dto/reorder-list.dto';
import { User } from '../users/entities/user.entity';
export declare class ListsController {
    private readonly listsService;
    constructor(listsService: ListsService);
    createList(boardId: string, dto: CreateListDto, user: User): Promise<import("./dto/list-response.dto").ListResponseDto>;
    updateList(boardId: string, id: string, dto: UpdateListDto, user: User): Promise<import("./dto/list-response.dto").ListResponseDto>;
    deleteList(boardId: string, id: string, user: User): Promise<void>;
    reorderList(boardId: string, id: string, dto: ReorderListDto, user: User): Promise<import("./dto/list-response.dto").ListResponseDto>;
}
