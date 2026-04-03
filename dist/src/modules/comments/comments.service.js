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
exports.CommentsService = void 0;
const common_1 = require("@nestjs/common");
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const comment_entity_1 = require("./entities/comment.entity");
const card_entity_1 = require("../cards/entities/card.entity");
const board_membership_entity_1 = require("../boards/entities/board-membership.entity");
const user_entity_1 = require("../users/entities/user.entity");
const comment_response_dto_1 = require("./dto/comment-response.dto");
let CommentsService = class CommentsService {
    constructor(em) {
        this.em = em;
    }
    async requireBoardMember(boardId, user) {
        if (user.role === user_entity_1.UserRole.ADMIN)
            return;
        const membership = await this.em.findOne(board_membership_entity_1.BoardMembership, {
            board: { id: boardId },
            user: { id: user.id },
        });
        if (!membership)
            throw new common_1.ForbiddenException('Not a board member');
    }
    async createComment(boardId, cardId, dto, user) {
        await this.requireBoardMember(boardId, user);
        const card = await this.em.findOne(card_entity_1.Card, { id: cardId, deletedAt: null });
        if (!card)
            throw new common_1.NotFoundException('Card not found');
        const comment = new comment_entity_1.Comment();
        comment.content = dto.content;
        comment.card = card;
        comment.author = user;
        await this.em.persistAndFlush(comment);
        return comment_response_dto_1.CommentResponseDto.fromEntity(comment);
    }
    async getComments(boardId, cardId, user) {
        await this.requireBoardMember(boardId, user);
        const comments = await this.em.find(comment_entity_1.Comment, { card: { id: cardId }, deletedAt: null }, { populate: ['author', 'card'], orderBy: { createdAt: 'DESC' } });
        return comments.map((c) => comment_response_dto_1.CommentResponseDto.fromEntity(c));
    }
    async updateComment(boardId, commentId, dto, user) {
        await this.requireBoardMember(boardId, user);
        const comment = await this.em.findOne(comment_entity_1.Comment, { id: commentId, deletedAt: null }, { populate: ['author', 'card'] });
        if (!comment)
            throw new common_1.NotFoundException('Comment not found');
        if (user.role !== user_entity_1.UserRole.ADMIN && comment.author.id !== user.id) {
            throw new common_1.ForbiddenException('Not comment author');
        }
        comment.content = dto.content;
        await this.em.flush();
        return comment_response_dto_1.CommentResponseDto.fromEntity(comment);
    }
    async deleteComment(boardId, commentId, user) {
        await this.requireBoardMember(boardId, user);
        const comment = await this.em.findOne(comment_entity_1.Comment, { id: commentId, deletedAt: null }, { populate: ['author'] });
        if (!comment)
            throw new common_1.NotFoundException('Comment not found');
        if (user.role !== user_entity_1.UserRole.ADMIN && comment.author.id !== user.id) {
            throw new common_1.ForbiddenException('Not comment author');
        }
        comment.deletedAt = new Date();
        await this.em.flush();
    }
};
exports.CommentsService = CommentsService;
exports.CommentsService = CommentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [better_sqlite_1.EntityManager])
], CommentsService);
//# sourceMappingURL=comments.service.js.map