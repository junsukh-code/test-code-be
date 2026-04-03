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
exports.ListsService = void 0;
const common_1 = require("@nestjs/common");
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const list_entity_1 = require("./entities/list.entity");
const card_entity_1 = require("../cards/entities/card.entity");
const board_entity_1 = require("../boards/entities/board.entity");
const board_membership_entity_1 = require("../boards/entities/board-membership.entity");
const user_entity_1 = require("../users/entities/user.entity");
const list_response_dto_1 = require("./dto/list-response.dto");
let ListsService = class ListsService {
    constructor(em) {
        this.em = em;
    }
    async requireBoardMemberOrAdmin(boardId, user) {
        const board = await this.em.findOne(board_entity_1.Board, { id: boardId }, { filters: ['notDeleted'] });
        if (!board)
            throw new common_1.NotFoundException('Board not found');
        if (user.role === user_entity_1.UserRole.ADMIN)
            return board;
        const membership = await this.em.findOne(board_membership_entity_1.BoardMembership, {
            board: { id: boardId },
            user: { id: user.id },
        });
        if (!membership)
            throw new common_1.ForbiddenException('Not a board member');
        return board;
    }
    async createList(boardId, dto, user) {
        const board = await this.requireBoardMemberOrAdmin(boardId, user);
        const lists = await this.em.find(list_entity_1.List, { board: { id: boardId }, deletedAt: null });
        const maxPos = lists.reduce((max, l) => (l.position > max ? l.position : max), 0);
        const position = maxPos + 1000;
        const list = new list_entity_1.List();
        list.title = dto.title;
        list.position = position;
        list.board = board;
        await this.em.persistAndFlush(list);
        return list_response_dto_1.ListResponseDto.fromEntity(list);
    }
    async updateList(boardId, listId, dto, user) {
        await this.requireBoardMemberOrAdmin(boardId, user);
        const list = await this.em.findOne(list_entity_1.List, { id: listId, board: { id: boardId }, deletedAt: null });
        if (!list)
            throw new common_1.NotFoundException('List not found');
        if (dto.title !== undefined)
            list.title = dto.title;
        await this.em.flush();
        return list_response_dto_1.ListResponseDto.fromEntity(list);
    }
    async deleteList(boardId, listId, user) {
        await this.requireBoardMemberOrAdmin(boardId, user);
        const list = await this.em.findOne(list_entity_1.List, { id: listId, board: { id: boardId }, deletedAt: null });
        if (!list)
            throw new common_1.NotFoundException('List not found');
        const now = new Date();
        await this.em.transactional(async (em) => {
            const cards = await em.find(card_entity_1.Card, { list: { id: listId }, deletedAt: null });
            for (const card of cards) {
                card.deletedAt = now;
            }
            list.deletedAt = now;
        });
    }
    async reorderList(boardId, listId, position, user) {
        await this.requireBoardMemberOrAdmin(boardId, user);
        const list = await this.em.findOne(list_entity_1.List, { id: listId, board: { id: boardId }, deletedAt: null });
        if (!list)
            throw new common_1.NotFoundException('List not found');
        list.position = position;
        await this.em.flush();
        return list_response_dto_1.ListResponseDto.fromEntity(list);
    }
};
exports.ListsService = ListsService;
exports.ListsService = ListsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [better_sqlite_1.EntityManager])
], ListsService);
//# sourceMappingURL=lists.service.js.map