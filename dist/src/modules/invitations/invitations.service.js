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
exports.InvitationsService = void 0;
const common_1 = require("@nestjs/common");
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const crypto_1 = require("crypto");
const invitation_entity_1 = require("./entities/invitation.entity");
const workspace_entity_1 = require("../workspaces/entities/workspace.entity");
const workspace_membership_entity_1 = require("../workspaces/entities/workspace-membership.entity");
const user_entity_1 = require("../users/entities/user.entity");
const invitation_response_dto_1 = require("./dto/invitation-response.dto");
let InvitationsService = class InvitationsService {
    constructor(em) {
        this.em = em;
    }
    async requireWorkspaceOwnerOrAdmin(workspaceId, user) {
        if (user.role === user_entity_1.UserRole.ADMIN)
            return;
        const membership = await this.em.findOne(workspace_membership_entity_1.WorkspaceMembership, {
            workspace: { id: workspaceId },
            user: { id: user.id },
        });
        if (!membership || (membership.role !== workspace_membership_entity_1.WorkspaceRole.OWNER && membership.role !== workspace_membership_entity_1.WorkspaceRole.ADMIN)) {
            throw new common_1.ForbiddenException('Only workspace owner or admin can manage invitations');
        }
    }
    async createInvitation(workspaceId, email, invitedBy) {
        await this.requireWorkspaceOwnerOrAdmin(workspaceId, invitedBy);
        const workspace = await this.em.findOne(workspace_entity_1.Workspace, { id: workspaceId }, { filters: ['notDeleted'] });
        if (!workspace)
            throw new common_1.NotFoundException('Workspace not found');
        const normalizedEmail = email.toLowerCase().trim();
        const existingUser = await this.em.findOne(user_entity_1.User, { email: normalizedEmail }, { filters: ['notDeleted'] });
        if (existingUser) {
            const existingMembership = await this.em.findOne(workspace_membership_entity_1.WorkspaceMembership, {
                workspace: { id: workspaceId },
                user: { id: existingUser.id },
            });
            if (existingMembership)
                throw new common_1.ConflictException('User is already a workspace member');
        }
        const existingInvitation = await this.em.findOne(invitation_entity_1.Invitation, {
            workspace: { id: workspaceId },
            email: normalizedEmail,
            status: invitation_entity_1.InvitationStatus.PENDING,
        });
        if (existingInvitation)
            throw new common_1.ConflictException('Invitation already pending for this email');
        const invitation = new invitation_entity_1.Invitation();
        invitation.workspace = workspace;
        invitation.email = normalizedEmail;
        invitation.invitedBy = invitedBy;
        invitation.token = (0, crypto_1.randomBytes)(32).toString('hex');
        invitation.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await this.em.persistAndFlush(invitation);
        await this.em.populate(invitation, ['workspace', 'invitedBy']);
        return invitation_response_dto_1.InvitationResponseDto.fromEntity(invitation);
    }
    async listWorkspaceInvitations(workspaceId, user) {
        await this.requireWorkspaceOwnerOrAdmin(workspaceId, user);
        const invitations = await this.em.find(invitation_entity_1.Invitation, { workspace: { id: workspaceId }, status: invitation_entity_1.InvitationStatus.PENDING }, { populate: ['workspace', 'invitedBy'], orderBy: { createdAt: 'DESC' } });
        return invitations.map((inv) => invitation_response_dto_1.InvitationResponseDto.fromEntity(inv));
    }
    async listMyInvitations(user) {
        const invitations = await this.em.find(invitation_entity_1.Invitation, { email: user.email, status: invitation_entity_1.InvitationStatus.PENDING }, { populate: ['workspace', 'invitedBy'], orderBy: { createdAt: 'DESC' } });
        return invitations
            .filter((inv) => inv.expiresAt > new Date())
            .map((inv) => invitation_response_dto_1.InvitationResponseDto.fromEntity(inv));
    }
    async acceptInvitation(invitationId, user) {
        const invitation = await this.em.findOne(invitation_entity_1.Invitation, { id: invitationId }, { populate: ['workspace', 'invitedBy'] });
        if (!invitation)
            throw new common_1.NotFoundException('Invitation not found');
        if (invitation.email !== user.email)
            throw new common_1.ForbiddenException('This invitation is not for you');
        if (invitation.status !== invitation_entity_1.InvitationStatus.PENDING)
            throw new common_1.ConflictException('Invitation already responded to');
        if (invitation.expiresAt < new Date())
            throw new common_1.ConflictException('Invitation has expired');
        await this.em.transactional(async (em) => {
            invitation.status = invitation_entity_1.InvitationStatus.ACCEPTED;
            const membership = new workspace_membership_entity_1.WorkspaceMembership();
            membership.workspace = invitation.workspace;
            membership.user = user;
            membership.role = workspace_membership_entity_1.WorkspaceRole.MEMBER;
            em.persist(membership);
        });
        return invitation_response_dto_1.InvitationResponseDto.fromEntity(invitation);
    }
    async declineInvitation(invitationId, user) {
        const invitation = await this.em.findOne(invitation_entity_1.Invitation, { id: invitationId }, { populate: ['workspace', 'invitedBy'] });
        if (!invitation)
            throw new common_1.NotFoundException('Invitation not found');
        if (invitation.email !== user.email)
            throw new common_1.ForbiddenException('This invitation is not for you');
        if (invitation.status !== invitation_entity_1.InvitationStatus.PENDING)
            throw new common_1.ConflictException('Invitation already responded to');
        invitation.status = invitation_entity_1.InvitationStatus.DECLINED;
        await this.em.flush();
        return invitation_response_dto_1.InvitationResponseDto.fromEntity(invitation);
    }
    async revokeInvitation(invitationId, user) {
        const invitation = await this.em.findOne(invitation_entity_1.Invitation, { id: invitationId }, { populate: ['workspace'] });
        if (!invitation)
            throw new common_1.NotFoundException('Invitation not found');
        await this.requireWorkspaceOwnerOrAdmin(invitation.workspace.id, user);
        if (invitation.status !== invitation_entity_1.InvitationStatus.PENDING) {
            throw new common_1.ConflictException('Can only revoke pending invitations');
        }
        await this.em.removeAndFlush(invitation);
    }
};
exports.InvitationsService = InvitationsService;
exports.InvitationsService = InvitationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [better_sqlite_1.EntityManager])
], InvitationsService);
//# sourceMappingURL=invitations.service.js.map