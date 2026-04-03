"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BoardsService = void 0;
const common_1 = require("@nestjs/common");
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const board_entity_1 = require("./entities/board.entity");
const board_membership_entity_1 = require("./entities/board-membership.entity");
const user_entity_1 = require("../users/entities/user.entity");
const workspace_entity_1 = require("../workspaces/entities/workspace.entity");
const workspace_membership_entity_1 = require("../workspaces/entities/workspace-membership.entity");
const list_entity_1 = require("../lists/entities/list.entity");
const card_entity_1 = require("../cards/entities/card.entity");
const board_response_dto_1 = require("./dto/board-response.dto");
const user_response_dto_1 = require("../users/dto/user-response.dto");
let BoardsService = class BoardsService {
    constructor(em) {
        this.em = em;
    }
    async isBoardMember(boardId, userId) {
        const membership = await this.em.findOne(board_membership_entity_1.BoardMembership, {
            board: { id: boardId },
            user: { id: userId },
        });
        return !!membership;
    }
    async requireMemberOrAdmin(boardId, user) {
        if (user.role === user_entity_1.UserRole.ADMIN)
            return;
        const isMember = await this.isBoardMember(boardId, user.id);
        if (!isMember)
            throw new common_1.ForbiddenException('Not a board member');
    }
    async requireOwnerOrAdmin(board, user) {
        if (user.role === user_entity_1.UserRole.ADMIN)
            return;
        if (board.owner.id !== user.id)
            throw new common_1.ForbiddenException('Not board owner');
    }
    async requireWorkspaceMember(workspaceId, userId) {
        const wsMembership = await this.em.findOne(workspace_membership_entity_1.WorkspaceMembership, {
            workspace: { id: workspaceId },
            user: { id: userId },
        });
        if (!wsMembership)
            throw new common_1.ForbiddenException('Not a workspace member');
    }
    async findBoardById(id) {
        const board = await this.em.findOne(board_entity_1.Board, { id }, { populate: ['owner', 'workspace'], filters: ['notDeleted'] });
        if (!board)
            throw new common_1.NotFoundException('Board not found');
        return board;
    }
    async createBoard(dto, owner) {
        const workspaceId = BigInt(dto.workspaceId);
        const workspace = await this.em.findOne(workspace_entity_1.Workspace, { id: workspaceId }, { filters: ['notDeleted'] });
        if (!workspace)
            throw new common_1.NotFoundException('Workspace not found');
        if (owner.role !== user_entity_1.UserRole.ADMIN) {
            await this.requireWorkspaceMember(workspaceId, owner.id);
        }
        const board = new board_entity_1.Board();
        board.title = dto.title;
        if (dto.description)
            board.description = dto.description;
        board.owner = owner;
        board.workspace = workspace;
        const membership = new board_membership_entity_1.BoardMembership();
        membership.board = board;
        membership.user = owner;
        await this.em.transactional(async (em) => {
            em.persist(board);
            em.persist(membership);
        });
        return board_response_dto_1.BoardResponseDto.fromEntity(board);
    }
    async listBoards(user, page, limit, workspaceId) {
        const offset = (page - 1) * limit;
        let boards;
        let total;
        if (user.role === user_entity_1.UserRole.ADMIN) {
            const where = { deletedAt: null };
            if (workspaceId)
                where['workspace'] = { id: workspaceId };
            [boards, total] = await this.em.findAndCount(board_entity_1.Board, where, { populate: ['owner', 'workspace'], limit, offset, orderBy: { createdAt: 'DESC' } });
        }
        else {
            const memberships = await this.em.find(board_membership_entity_1.BoardMembership, {
                user: { id: user.id },
            }, { populate: ['board', 'board.owner', 'board.workspace'] });
            let allBoards = memberships
                .map((m) => m.board)
                .filter((b) => !b.deletedAt);
            if (workspaceId) {
                allBoards = allBoards.filter((b) => b.workspace.id === workspaceId);
            }
            total = allBoards.length;
            boards = allBoards.slice(offset, offset + limit);
        }
        return {
            data: boards.map((b) => board_response_dto_1.BoardResponseDto.fromEntity(b)),
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getBoardDetail(id, user) {
        await this.requireMemberOrAdmin(id, user);
        const board = await this.findBoardById(id);
        const memberships = await this.em.find(board_membership_entity_1.BoardMembership, { board: { id } }, { populate: ['user'] });
        const lists = await this.em.find(list_entity_1.List, { board: { id }, deletedAt: null }, { orderBy: { position: 'ASC' } });
        const listIds = lists.map((l) => l.id);
        const cards = listIds.length
            ? await this.em.find(card_entity_1.Card, { list: { id: { $in: listIds } }, deletedAt: null }, { populate: ['assignee'], orderBy: { position: 'ASC' } })
            : [];
        const cardsByListId = new Map();
        for (const card of cards) {
            const listId = card.list.id;
            if (!cardsByListId.has(listId))
                cardsByListId.set(listId, []);
            cardsByListId.get(listId).push(card);
        }
        const detail = new board_response_dto_1.BoardDetailDto();
        Object.assign(detail, board_response_dto_1.BoardResponseDto.fromEntity(board));
        detail.members = memberships.map((m) => user_response_dto_1.UserResponseDto.fromEntity(m.user));
        detail.lists = lists.map((list) => {
            const listCards = cardsByListId.get(list.id) ?? [];
            return {
                id: list.id.toString(),
                title: list.title,
                position: list.position,
                createdAt: list.createdAt,
                updatedAt: list.updatedAt,
                cards: listCards.map((card) => ({
                    id: card.id.toString(),
                    title: card.title,
                    description: card.description,
                    position: card.position,
                    assigneeId: card.assignee?.id.toString(),
                    createdAt: card.createdAt,
                    updatedAt: card.updatedAt,
                })),
            };
        });
        return detail;
    }
    async updateBoard(id, dto, user) {
        const board = await this.findBoardById(id);
        await this.requireOwnerOrAdmin(board, user);
        if (dto.title !== undefined)
            board.title = dto.title;
        if (dto.description !== undefined)
            board.description = dto.description;
        await this.em.flush();
        return board_response_dto_1.BoardResponseDto.fromEntity(board);
    }
    async deleteBoard(id, user) {
        const board = await this.findBoardById(id);
        await this.requireOwnerOrAdmin(board, user);
        board.deletedAt = new Date();
        await this.em.flush();
    }
    async addMember(boardId, userId, actor) {
        const board = await this.findBoardById(boardId);
        await this.requireOwnerOrAdmin(board, actor);
        const targetUser = await this.em.findOne(user_entity_1.User, { id: userId }, { filters: ['notDeleted'] });
        if (!targetUser)
            throw new common_1.NotFoundException('User not found');
        const existing = await this.em.findOne(board_membership_entity_1.BoardMembership, {
            board: { id: boardId },
            user: { id: userId },
        });
        if (existing)
            throw new common_1.ConflictException('User is already a member');
        const membership = new board_membership_entity_1.BoardMembership();
        membership.board = board;
        membership.user = targetUser;
        await this.em.persistAndFlush(membership);
        return {
            user: user_response_dto_1.UserResponseDto.fromEntity(targetUser),
            addedAt: membership.createdAt,
        };
    }
    async removeMember(boardId, userId, actor) {
        const board = await this.findBoardById(boardId);
        await this.requireOwnerOrAdmin(board, actor);
        const membership = await this.em.findOne(board_membership_entity_1.BoardMembership, {
            board: { id: boardId },
            user: { id: userId },
        });
        if (!membership)
            throw new common_1.NotFoundException('Membership not found');
        await this.em.removeAndFlush(membership);
    }
    async getMembers(boardId, actor) {
        await this.requireMemberOrAdmin(boardId, actor);
        const memberships = await this.em.find(board_membership_entity_1.BoardMembership, { board: { id: boardId } }, { populate: ['user'] });
        return memberships.map((m) => user_response_dto_1.UserResponseDto.fromEntity(m.user));
    }
};
exports.BoardsService = BoardsService;
exports.BoardsService = BoardsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [better_sqlite_1.EntityManager])
], BoardsService);
//# sourceMappingURL=boards.service.js.map