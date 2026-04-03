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
exports.Workspace = void 0;
const core_1 = require("@mikro-orm/core");
const user_entity_1 = require("../../users/entities/user.entity");
let Workspace = class Workspace {
    constructor() {
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }
};
exports.Workspace = Workspace;
__decorate([
    (0, core_1.PrimaryKey)({ type: core_1.BigIntType, autoincrement: true }),
    __metadata("design:type", BigInt)
], Workspace.prototype, "id", void 0);
__decorate([
    (0, core_1.Property)(),
    __metadata("design:type", String)
], Workspace.prototype, "name", void 0);
__decorate([
    (0, core_1.Property)({ nullable: true, columnType: 'text' }),
    __metadata("design:type", String)
], Workspace.prototype, "description", void 0);
__decorate([
    (0, core_1.ManyToOne)(() => user_entity_1.User, { fieldName: 'owner_id' }),
    __metadata("design:type", user_entity_1.User)
], Workspace.prototype, "owner", void 0);
__decorate([
    (0, core_1.Property)({ onCreate: () => new Date() }),
    __metadata("design:type", Date)
], Workspace.prototype, "createdAt", void 0);
__decorate([
    (0, core_1.Property)({ onCreate: () => new Date(), onUpdate: () => new Date() }),
    __metadata("design:type", Date)
], Workspace.prototype, "updatedAt", void 0);
__decorate([
    (0, core_1.Property)({ nullable: true }),
    __metadata("design:type", Date)
], Workspace.prototype, "deletedAt", void 0);
exports.Workspace = Workspace = __decorate([
    (0, core_1.Filter)({ name: 'notDeleted', cond: { deletedAt: null } }),
    (0, core_1.Entity)({ tableName: 'workspaces' })
], Workspace);
//# sourceMappingURL=workspace.entity.js.map