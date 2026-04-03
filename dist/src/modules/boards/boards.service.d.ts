import { EntityManager } from '@mikro-orm/better-sqlite';
import { Board } from './entities/board.entity';
import { User } from '../users/entities/user.entity';
import { BoardResponseDto, BoardDetailDto } from './dto/board-response.dto';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
export declare class BoardsService {
    private readonly em;
    constructor(em: EntityManager);
    private isBoardMember;
    private requireMemberOrAdmin;
    private requireOwnerOrAdmin;
    private requireWorkspaceMember;
    findBoardById(id: bigint): Promise<Board>;
    createBoard(dto: CreateBoardDto, owner: User): Promise<BoardResponseDto>;
    listBoards(user: User, page: number, limit: number, workspaceId?: bigint): Promise<{
        data: BoardResponseDto[];
        meta: object;
    }>;
    getBoardDetail(id: bigint, user: User): Promise<BoardDetailDto>;
    updateBoard(id: bigint, dto: UpdateBoardDto, user: User): Promise<BoardResponseDto>;
    deleteBoard(id: bigint, user: User): Promise<void>;
    addMember(boardId: bigint, userId: bigint, actor: User): Promise<{
        user: UserResponseDto;
        addedAt: Date;
    }>;
    removeMember(boardId: bigint, userId: bigint, actor: User): Promise<void>;
    getMembers(boardId: bigint, actor: User): Promise<UserResponseDto[]>;
}
