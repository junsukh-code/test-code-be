import { BoardsService } from './boards.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { User } from '../users/entities/user.entity';
export declare class BoardsController {
    private readonly boardsService;
    constructor(boardsService: BoardsService);
    createBoard(dto: CreateBoardDto, user: User): Promise<import("./dto/board-response.dto").BoardResponseDto>;
    listBoards(user: User, page: number, limit: number, workspaceId?: string): Promise<{
        data: import("./dto/board-response.dto").BoardResponseDto[];
        meta: object;
    }>;
    getBoardDetail(id: string, user: User): Promise<import("./dto/board-response.dto").BoardDetailDto>;
    updateBoard(id: string, dto: UpdateBoardDto, user: User): Promise<import("./dto/board-response.dto").BoardResponseDto>;
    deleteBoard(id: string, user: User): Promise<void>;
    addMember(boardId: string, dto: AddMemberDto, user: User): Promise<{
        user: import("../users/dto/user-response.dto").UserResponseDto;
        addedAt: Date;
    }>;
    removeMember(boardId: string, userId: string, user: User): Promise<void>;
    getMembers(boardId: string, user: User): Promise<import("../users/dto/user-response.dto").UserResponseDto[]>;
}
