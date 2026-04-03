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
exports.List = void 0;
const core_1 = require("@mikro-orm/core");
const board_entity_1 = require("../../boards/entities/board.entity");
let List = class List {
    constructor() {
        this.position = 0;
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }
};
exports.List = List;
__decorate([
    (0, core_1.PrimaryKey)({ type: core_1.BigIntType, autoincrement: true }),
    __metadata("design:type", BigInt)
], List.prototype, "id", void 0);
__decorate([
    (0, core_1.Property)(),
    __metadata("design:type", String)
], List.prototype, "title", void 0);
__decorate([
    (0, core_1.Property)(),
    __metadata("design:type", Number)
], List.prototype, "position", void 0);
__decorate([
    (0, core_1.ManyToOne)(() => board_entity_1.Board, { fieldName: 'board_id' }),
    __metadata("design:type", board_entity_1.Board)
], List.prototype, "board", void 0);
__decorate([
    (0, core_1.Property)({ onCreate: () => new Date() }),
    __metadata("design:type", Date)
], List.prototype, "createdAt", void 0);
__decorate([
    (0, core_1.Property)({ onCreate: () => new Date(), onUpdate: () => new Date() }),
    __metadata("design:type", Date)
], List.prototype, "updatedAt", void 0);
__decorate([
    (0, core_1.Property)({ nullable: true }),
    __metadata("design:type", Date)
], List.prototype, "deletedAt", void 0);
exports.List = List = __decorate([
    (0, core_1.Filter)({ name: 'notDeleted', cond: { deletedAt: null } }),
    (0, core_1.Entity)({ tableName: 'lists' })
], List);
//# sourceMappingURL=list.entity.js.map