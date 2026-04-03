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
exports.BoardMembership = void 0;
const core_1 = require("@mikro-orm/core");
const user_entity_1 = require("../../users/entities/user.entity");
const board_entity_1 = require("./board.entity");
let BoardMembership = class BoardMembership {
    constructor() {
        this.createdAt = new Date();
    }
};
exports.BoardMembership = BoardMembership;
__decorate([
    (0, core_1.PrimaryKey)({ type: core_1.BigIntType, autoincrement: true }),
    __metadata("design:type", BigInt)
], BoardMembership.prototype, "id", void 0);
__decorate([
    (0, core_1.ManyToOne)(() => board_entity_1.Board, { fieldName: 'board_id' }),
    __metadata("design:type", board_entity_1.Board)
], BoardMembership.prototype, "board", void 0);
__decorate([
    (0, core_1.ManyToOne)(() => user_entity_1.User, { fieldName: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], BoardMembership.prototype, "user", void 0);
__decorate([
    (0, core_1.Property)({ onCreate: () => new Date() }),
    __metadata("design:type", Date)
], BoardMembership.prototype, "createdAt", void 0);
exports.BoardMembership = BoardMembership = __decorate([
    (0, core_1.Unique)({ properties: ['board', 'user'] }),
    (0, core_1.Entity)({ tableName: 'board_memberships' })
], BoardMembership);
//# sourceMappingURL=board-membership.entity.js.map