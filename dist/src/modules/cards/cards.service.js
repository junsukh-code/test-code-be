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
exports.CardsService = void 0;
const common_1 = require("@nestjs/common");
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const card_entity_1 = require("./entities/card.entity");
const list_entity_1 = require("../lists/entities/list.entity");
const board_entity_1 = require("../boards/entities/board.entity");
const board_membership_entity_1 = require("../boards/entities/board-membership.entity");
const user_entity_1 = require("../users/entities/user.entity");
const card_response_dto_1 = require("./dto/card-response.dto");
let CardsService = class CardsService {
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
    async getListInBoard(listId, boardId) {
        const list = await this.em.findOne(list_entity_1.List, {
            id: listId,
            board: { id: boardId },
            deletedAt: null,
        });
        if (!list)
            throw new common_1.NotFoundException('List not found');
        return list;
    }
    async createCard(boardId, listId, dto, user) {
        await this.requireBoardMemberOrAdmin(boardId, user);
        const list = await this.getListInBoard(listId, boardId);
        const cards = await this.em.find(card_entity_1.Card, { list: { id: listId }, deletedAt: null });
        const maxPos = cards.reduce((max, c) => (c.position > max ? c.position : max), 0);
        const position = maxPos + 1000;
        let assignee;
        if (dto.assigneeId) {
            const found = await this.em.findOne(user_entity_1.User, { id: BigInt(dto.assigneeId) }, { filters: ['notDeleted'] });
            if (!found)
                throw new common_1.NotFoundException('Assignee not found');
            assignee = found;
        }
        const card = new card_entity_1.Card();
        card.title = dto.title;
        if (dto.description)
            card.description = dto.description;
        card.position = position;
        card.list = list;
        if (assignee)
            card.assignee = assignee;
        await this.em.persistAndFlush(card);
        return card_response_dto_1.CardResponseDto.fromEntity(card);
    }
    async getCard(boardId, cardId, user) {
        const board = await this.requireBoardMemberOrAdmin(boardId, user);
        const card = await this.em.findOne(card_entity_1.Card, { id: cardId, deletedAt: null }, { populate: ['list', 'assignee'] });
        if (!card)
            throw new common_1.NotFoundException('Card not found');
        const detail = new card_response_dto_1.CardDetailDto();
        Object.assign(detail, card_response_dto_1.CardResponseDto.fromEntity(card));
        detail.boardId = board.id.toString();
        return detail;
    }
    async updateCard(boardId, cardId, dto, user) {
        await this.requireBoardMemberOrAdmin(boardId, user);
        const card = await this.em.findOne(card_entity_1.Card, { id: cardId, deletedAt: null }, { populate: ['list', 'assignee'] });
        if (!card)
            throw new common_1.NotFoundException('Card not found');
        if (dto.title !== undefined)
            card.title = dto.title;
        if (dto.description !== undefined)
            card.description = dto.description;
        if (dto.assigneeId !== undefined) {
            if (dto.assigneeId === null || dto.assigneeId === '') {
                card.assignee = undefined;
            }
            else {
                const assignee = await this.em.findOne(user_entity_1.User, { id: BigInt(dto.assigneeId) }, { filters: ['notDeleted'] });
                if (!assignee)
                    throw new common_1.NotFoundException('Assignee not found');
                card.assignee = assignee;
            }
        }
        await this.em.flush();
        return card_response_dto_1.CardResponseDto.fromEntity(card);
    }
    async deleteCard(boardId, cardId, user) {
        await this.requireBoardMemberOrAdmin(boardId, user);
        const card = await this.em.findOne(card_entity_1.Card, { id: cardId, deletedAt: null });
        if (!card)
            throw new common_1.NotFoundException('Card not found');
        card.deletedAt = new Date();
        await this.em.flush();
    }
    async moveCard(boardId, cardId, listId, position, user) {
        await this.requireBoardMemberOrAdmin(boardId, user);
        const card = await this.em.findOne(card_entity_1.Card, { id: cardId, deletedAt: null }, { populate: ['list', 'assignee'] });
        if (!card)
            throw new common_1.NotFoundException('Card not found');
        const targetList = await this.getListInBoard(listId, boardId);
        await this.em.transactional(async (em) => {
            card.list = targetList;
            card.position = position;
            em.persist(card);
        });
        return card_response_dto_1.CardResponseDto.fromEntity(card);
    }
};
exports.CardsService = CardsService;
exports.CardsService = CardsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [better_sqlite_1.EntityManager])
], CardsService);
//# sourceMappingURL=cards.service.js.map