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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CardsController = void 0;
const common_1 = require("@nestjs/common");
const cards_service_1 = require("./cards.service");
const create_card_dto_1 = require("./dto/create-card.dto");
const update_card_dto_1 = require("./dto/update-card.dto");
const move_card_dto_1 = require("./dto/move-card.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const user_entity_1 = require("../users/entities/user.entity");
let CardsController = class CardsController {
    constructor(cardsService) {
        this.cardsService = cardsService;
    }
    createCard(boardId, listId, dto, user) {
        return this.cardsService.createCard(BigInt(boardId), BigInt(listId), dto, user);
    }
    getCard(boardId, id, user) {
        return this.cardsService.getCard(BigInt(boardId), BigInt(id), user);
    }
    updateCard(boardId, id, dto, user) {
        return this.cardsService.updateCard(BigInt(boardId), BigInt(id), dto, user);
    }
    deleteCard(boardId, id, user) {
        return this.cardsService.deleteCard(BigInt(boardId), BigInt(id), user);
    }
    moveCard(boardId, id, dto, user) {
        return this.cardsService.moveCard(BigInt(boardId), BigInt(id), BigInt(dto.listId), dto.position, user);
    }
};
exports.CardsController = CardsController;
__decorate([
    (0, common_1.Post)('lists/:listId/cards'),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Param)('listId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, create_card_dto_1.CreateCardDto,
        user_entity_1.User]),
    __metadata("design:returntype", void 0)
], CardsController.prototype, "createCard", null);
__decorate([
    (0, common_1.Get)('cards/:id'),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], CardsController.prototype, "getCard", null);
__decorate([
    (0, common_1.Patch)('cards/:id'),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_card_dto_1.UpdateCardDto,
        user_entity_1.User]),
    __metadata("design:returntype", void 0)
], CardsController.prototype, "updateCard", null);
__decorate([
    (0, common_1.Delete)('cards/:id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], CardsController.prototype, "deleteCard", null);
__decorate([
    (0, common_1.Patch)('cards/:id/move'),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, move_card_dto_1.MoveCardDto,
        user_entity_1.User]),
    __metadata("design:returntype", void 0)
], CardsController.prototype, "moveCard", null);
exports.CardsController = CardsController = __decorate([
    (0, common_1.Controller)({ path: 'boards/:boardId', version: '1' }),
    __metadata("design:paramtypes", [cards_service_1.CardsService])
], CardsController);
//# sourceMappingURL=cards.controller.js.map