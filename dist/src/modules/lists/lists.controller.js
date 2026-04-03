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
exports.ListsController = void 0;
const common_1 = require("@nestjs/common");
const lists_service_1 = require("./lists.service");
const create_list_dto_1 = require("./dto/create-list.dto");
const update_list_dto_1 = require("./dto/update-list.dto");
const reorder_list_dto_1 = require("./dto/reorder-list.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const user_entity_1 = require("../users/entities/user.entity");
let ListsController = class ListsController {
    constructor(listsService) {
        this.listsService = listsService;
    }
    createList(boardId, dto, user) {
        return this.listsService.createList(BigInt(boardId), dto, user);
    }
    updateList(boardId, id, dto, user) {
        return this.listsService.updateList(BigInt(boardId), BigInt(id), dto, user);
    }
    deleteList(boardId, id, user) {
        return this.listsService.deleteList(BigInt(boardId), BigInt(id), user);
    }
    reorderList(boardId, id, dto, user) {
        return this.listsService.reorderList(BigInt(boardId), BigInt(id), dto.position, user);
    }
};
exports.ListsController = ListsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_list_dto_1.CreateListDto,
        user_entity_1.User]),
    __metadata("design:returntype", void 0)
], ListsController.prototype, "createList", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_list_dto_1.UpdateListDto,
        user_entity_1.User]),
    __metadata("design:returntype", void 0)
], ListsController.prototype, "updateList", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], ListsController.prototype, "deleteList", null);
__decorate([
    (0, common_1.Patch)(':id/reorder'),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, reorder_list_dto_1.ReorderListDto,
        user_entity_1.User]),
    __metadata("design:returntype", void 0)
], ListsController.prototype, "reorderList", null);
exports.ListsController = ListsController = __decorate([
    (0, common_1.Controller)({ path: 'boards/:boardId/lists', version: '1' }),
    __metadata("design:paramtypes", [lists_service_1.ListsService])
], ListsController);
//# sourceMappingURL=lists.controller.js.map