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
exports.BoardsController = void 0;
const common_1 = require("@nestjs/common");
const boards_service_1 = require("./boards.service");
const create_board_dto_1 = require("./dto/create-board.dto");
const update_board_dto_1 = require("./dto/update-board.dto");
const add_member_dto_1 = require("./dto/add-member.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const user_entity_1 = require("../users/entities/user.entity");
let BoardsController = class BoardsController {
    constructor(boardsService) {
        this.boardsService = boardsService;
    }
    createBoard(dto, user) {
        return this.boardsService.createBoard(dto, user);
    }
    listBoards(user, page, limit, workspaceId) {
        return this.boardsService.listBoards(user, page, limit, workspaceId ? BigInt(workspaceId) : undefined);
    }
    getBoardDetail(id, user) {
        return this.boardsService.getBoardDetail(BigInt(id), user);
    }
    updateBoard(id, dto, user) {
        return this.boardsService.updateBoard(BigInt(id), dto, user);
    }
    deleteBoard(id, user) {
        return this.boardsService.deleteBoard(BigInt(id), user);
    }
    addMember(boardId, dto, user) {
        return this.boardsService.addMember(BigInt(boardId), BigInt(dto.userId), user);
    }
    removeMember(boardId, userId, user) {
        return this.boardsService.removeMember(BigInt(boardId), BigInt(userId), user);
    }
    getMembers(boardId, user) {
        return this.boardsService.getMembers(BigInt(boardId), user);
    }
};
exports.BoardsController = BoardsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_board_dto_1.CreateBoardDto, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BoardsController.prototype, "createBoard", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(20), common_1.ParseIntPipe)),
    __param(3, (0, common_1.Query)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User, Number, Number, String]),
    __metadata("design:returntype", void 0)
], BoardsController.prototype, "listBoards", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BoardsController.prototype, "getBoardDetail", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_board_dto_1.UpdateBoardDto,
        user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BoardsController.prototype, "updateBoard", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BoardsController.prototype, "deleteBoard", null);
__decorate([
    (0, common_1.Post)(':boardId/members'),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, add_member_dto_1.AddMemberDto,
        user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BoardsController.prototype, "addMember", null);
__decorate([
    (0, common_1.Delete)(':boardId/members/:userId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BoardsController.prototype, "removeMember", null);
__decorate([
    (0, common_1.Get)(':boardId/members'),
    __param(0, (0, common_1.Param)('boardId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BoardsController.prototype, "getMembers", null);
exports.BoardsController = BoardsController = __decorate([
    (0, common_1.Controller)({ path: 'boards', version: '1' }),
    __metadata("design:paramtypes", [boards_service_1.BoardsService])
], BoardsController);
//# sourceMappingURL=boards.controller.js.map