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
exports.Invitation = exports.InvitationStatus = void 0;
const core_1 = require("@mikro-orm/core");
const user_entity_1 = require("../../users/entities/user.entity");
const workspace_entity_1 = require("../../workspaces/entities/workspace.entity");
var InvitationStatus;
(function (InvitationStatus) {
    InvitationStatus["PENDING"] = "PENDING";
    InvitationStatus["ACCEPTED"] = "ACCEPTED";
    InvitationStatus["DECLINED"] = "DECLINED";
})(InvitationStatus || (exports.InvitationStatus = InvitationStatus = {}));
let Invitation = class Invitation {
    constructor() {
        this.status = InvitationStatus.PENDING;
        this.createdAt = new Date();
    }
};
exports.Invitation = Invitation;
__decorate([
    (0, core_1.PrimaryKey)({ type: core_1.BigIntType, autoincrement: true }),
    __metadata("design:type", BigInt)
], Invitation.prototype, "id", void 0);
__decorate([
    (0, core_1.ManyToOne)(() => workspace_entity_1.Workspace, { fieldName: 'workspace_id' }),
    __metadata("design:type", workspace_entity_1.Workspace)
], Invitation.prototype, "workspace", void 0);
__decorate([
    (0, core_1.Property)(),
    __metadata("design:type", String)
], Invitation.prototype, "email", void 0);
__decorate([
    (0, core_1.ManyToOne)(() => user_entity_1.User, { fieldName: 'invited_by_id' }),
    __metadata("design:type", user_entity_1.User)
], Invitation.prototype, "invitedBy", void 0);
__decorate([
    (0, core_1.Enum)({ items: () => InvitationStatus, default: InvitationStatus.PENDING }),
    __metadata("design:type", String)
], Invitation.prototype, "status", void 0);
__decorate([
    (0, core_1.Property)({ unique: true }),
    __metadata("design:type", String)
], Invitation.prototype, "token", void 0);
__decorate([
    (0, core_1.Property)({ onCreate: () => new Date() }),
    __metadata("design:type", Date)
], Invitation.prototype, "createdAt", void 0);
__decorate([
    (0, core_1.Property)(),
    __metadata("design:type", Date)
], Invitation.prototype, "expiresAt", void 0);
exports.Invitation = Invitation = __decorate([
    (0, core_1.Entity)({ tableName: 'invitations' })
], Invitation);
//# sourceMappingURL=invitation.entity.js.map