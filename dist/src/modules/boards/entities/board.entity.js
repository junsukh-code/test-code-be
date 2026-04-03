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
exports.Board = void 0;
const core_1 = require("@mikro-orm/core");
const user_entity_1 = require("../../users/entities/user.entity");
const workspace_entity_1 = require("../../workspaces/entities/workspace.entity");
let Board = class Board {
    constructor() {
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }
};
exports.Board = Board;
__decorate([
    (0, core_1.PrimaryKey)({ type: core_1.BigIntType, autoincrement: true }),
    __metadata("design:type", BigInt)
], Board.prototype, "id", void 0);
__decorate([
    (0, core_1.Property)(),
    __metadata("design:type", String)
], Board.prototype, "title", void 0);
__decorate([
    (0, core_1.Property)({ nullable: true, columnType: 'text' }),
    __metadata("design:type", String)
], Board.prototype, "description", void 0);
__decorate([
    (0, core_1.ManyToOne)(() => user_entity_1.User, { fieldName: 'owner_id' }),
    __metadata("design:type", user_entity_1.User)
], Board.prototype, "owner", void 0);
__decorate([
    (0, core_1.ManyToOne)(() => workspace_entity_1.Workspace, { fieldName: 'workspace_id' }),
    __metadata("design:type", workspace_entity_1.Workspace)
], Board.prototype, "workspace", void 0);
__decorate([
    (0, core_1.Property)({ onCreate: () => new Date() }),
    __metadata("design:type", Date)
], Board.prototype, "createdAt", void 0);
__decorate([
    (0, core_1.Property)({ onCreate: () => new Date(), onUpdate: () => new Date() }),
    __metadata("design:type", Date)
], Board.prototype, "updatedAt", void 0);
__decorate([
    (0, core_1.Property)({ nullable: true }),
    __metadata("design:type", Date)
], Board.prototype, "deletedAt", void 0);
exports.Board = Board = __decorate([
    (0, core_1.Filter)({ name: 'notDeleted', cond: { deletedAt: null } }),
    (0, core_1.Entity)({ tableName: 'boards' })
], Board);
//# sourceMappingURL=board.entity.js.map