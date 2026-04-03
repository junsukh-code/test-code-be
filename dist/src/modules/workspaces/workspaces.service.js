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
exports.WorkspacesService = void 0;
const common_1 = require("@nestjs/common");
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const workspace_entity_1 = require("./entities/workspace.entity");
const workspace_membership_entity_1 = require("./entities/workspace-membership.entity");
const user_entity_1 = require("../users/entities/user.entity");
const workspace_response_dto_1 = require("./dto/workspace-response.dto");
let WorkspacesService = class WorkspacesService {
    constructor(em) {
        this.em = em;
    }
    async findWorkspaceById(id) {
        const workspace = await this.em.findOne(workspace_entity_1.Workspace, { id }, { populate: ['owner'], filters: ['notDeleted'] });
        if (!workspace)
            throw new common_1.NotFoundException('Workspace not found');
        return workspace;
    }
    async getMembership(workspaceId, userId) {
        return this.em.findOne(workspace_membership_entity_1.WorkspaceMembership, {
            workspace: { id: workspaceId },
            user: { id: userId },
        });
    }
    async requireMemberOrAdmin(workspaceId, user) {
        if (user.role === user_entity_1.UserRole.ADMIN) {
            const membership = await this.getMembership(workspaceId, user.id);
            return membership ?? { role: workspace_membership_entity_1.WorkspaceRole.ADMIN };
        }
        const membership = await this.getMembership(workspaceId, user.id);
        if (!membership)
            throw new common_1.ForbiddenException('Not a workspace member');
        return membership;
    }
    async requireOwnerOrAdmin(workspaceId, user) {
        if (user.role === user_entity_1.UserRole.ADMIN)
            return;
        const membership = await this.getMembership(workspaceId, user.id);
        if (!membership || membership.role !== workspace_membership_entity_1.WorkspaceRole.OWNER) {
            throw new common_1.ForbiddenException('Only workspace owner can perform this action');
        }
    }
    async createWorkspace(dto, owner) {
        const workspace = new workspace_entity_1.Workspace();
        workspace.name = dto.name;
        if (dto.description)
            workspace.description = dto.description;
        workspace.owner = owner;
        const membership = new workspace_membership_entity_1.WorkspaceMembership();
        membership.workspace = workspace;
        membership.user = owner;
        membership.role = workspace_membership_entity_1.WorkspaceRole.OWNER;
        await this.em.transactional(async (em) => {
            em.persist(workspace);
            em.persist(membership);
        });
        return workspace_response_dto_1.WorkspaceResponseDto.fromEntity(workspace, workspace_membership_entity_1.WorkspaceRole.OWNER);
    }
    async listWorkspaces(user) {
        if (user.role === user_entity_1.UserRole.ADMIN) {
            const workspaces = await this.em.find(workspace_entity_1.Workspace, { deletedAt: null }, { populate: ['owner'], orderBy: { createdAt: 'DESC' } });
            const memberships = await this.em.find(workspace_membership_entity_1.WorkspaceMembership, {
                user: { id: user.id },
            });
            const roleMap = new Map(memberships.map((m) => [m.workspace.id.toString(), m.role]));
            return workspaces.map((w) => workspace_response_dto_1.WorkspaceResponseDto.fromEntity(w, roleMap.get(w.id.toString()) ?? workspace_membership_entity_1.WorkspaceRole.ADMIN));
        }
        const memberships = await this.em.find(workspace_membership_entity_1.WorkspaceMembership, { user: { id: user.id } }, { populate: ['workspace', 'workspace.owner'] });
        return memberships
            .filter((m) => !m.workspace.deletedAt)
            .map((m) => workspace_response_dto_1.WorkspaceResponseDto.fromEntity(m.workspace, m.role));
    }
    async getWorkspace(id, user) {
        const membership = await this.requireMemberOrAdmin(id, user);
        const workspace = await this.findWorkspaceById(id);
        return workspace_response_dto_1.WorkspaceResponseDto.fromEntity(workspace, membership.role);
    }
    async updateWorkspace(id, dto, user) {
        await this.requireOwnerOrAdmin(id, user);
        const workspace = await this.findWorkspaceById(id);
        if (dto.name !== undefined)
            workspace.name = dto.name;
        if (dto.description !== undefined)
            workspace.description = dto.description;
        await this.em.flush();
        const membership = await this.getMembership(id, user.id);
        return workspace_response_dto_1.WorkspaceResponseDto.fromEntity(workspace, membership?.role ?? workspace_membership_entity_1.WorkspaceRole.ADMIN);
    }
    async deleteWorkspace(id, user) {
        await this.requireOwnerOrAdmin(id, user);
        const workspace = await this.findWorkspaceById(id);
        workspace.deletedAt = new Date();
        await this.em.flush();
    }
    async getMembers(workspaceId, user) {
        await this.requireMemberOrAdmin(workspaceId, user);
        const memberships = await this.em.find(workspace_membership_entity_1.WorkspaceMembership, { workspace: { id: workspaceId } }, { populate: ['user'] });
        return memberships.map((m) => ({
            id: m.user.id.toString(),
            email: m.user.email,
            name: m.user.name,
            avatarUrl: m.user.avatarUrl,
            role: m.role,
            joinedAt: m.createdAt,
        }));
    }
    async addMember(workspaceId, userId, role, actor) {
        await this.requireOwnerOrAdmin(workspaceId, actor);
        const workspace = await this.findWorkspaceById(workspaceId);
        const targetUser = await this.em.findOne(user_entity_1.User, { id: userId }, { filters: ['notDeleted'] });
        if (!targetUser)
            throw new common_1.NotFoundException('User not found');
        const existing = await this.getMembership(workspaceId, userId);
        if (existing)
            throw new common_1.ConflictException('User is already a workspace member');
        const membership = new workspace_membership_entity_1.WorkspaceMembership();
        membership.workspace = workspace;
        membership.user = targetUser;
        membership.role = role === workspace_membership_entity_1.WorkspaceRole.OWNER ? workspace_membership_entity_1.WorkspaceRole.MEMBER : role;
        await this.em.persistAndFlush(membership);
        return {
            id: targetUser.id.toString(),
            email: targetUser.email,
            name: targetUser.name,
            avatarUrl: targetUser.avatarUrl,
            role: membership.role,
            joinedAt: membership.createdAt,
        };
    }
    async removeMember(workspaceId, userId, actor) {
        await this.requireOwnerOrAdmin(workspaceId, actor);
        const membership = await this.getMembership(workspaceId, userId);
        if (!membership)
            throw new common_1.NotFoundException('Membership not found');
        if (membership.role === workspace_membership_entity_1.WorkspaceRole.OWNER) {
            throw new common_1.ForbiddenException('Cannot remove workspace owner');
        }
        await this.em.removeAndFlush(membership);
    }
    async updateMemberRole(workspaceId, userId, role, actor) {
        await this.requireOwnerOrAdmin(workspaceId, actor);
        const membership = await this.em.findOne(workspace_membership_entity_1.WorkspaceMembership, { workspace: { id: workspaceId }, user: { id: userId } }, { populate: ['user'] });
        if (!membership)
            throw new common_1.NotFoundException('Membership not found');
        if (membership.role === workspace_membership_entity_1.WorkspaceRole.OWNER) {
            throw new common_1.ForbiddenException('Cannot change owner role');
        }
        if (role === workspace_membership_entity_1.WorkspaceRole.OWNER) {
            throw new common_1.ForbiddenException('Cannot assign owner role');
        }
        membership.role = role;
        await this.em.flush();
        return {
            id: membership.user.id.toString(),
            email: membership.user.email,
            name: membership.user.name,
            avatarUrl: membership.user.avatarUrl,
            role: membership.role,
            joinedAt: membership.createdAt,
        };
    }
};
exports.WorkspacesService = WorkspacesService;
exports.WorkspacesService = WorkspacesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [better_sqlite_1.EntityManager])
], WorkspacesService);
//# sourceMappingURL=workspaces.service.js.map