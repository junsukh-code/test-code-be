import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/better-sqlite';
import { Workspace } from './entities/workspace.entity';
import { WorkspaceMembership, WorkspaceRole } from './entities/workspace-membership.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { WorkspaceResponseDto, WorkspaceMemberDto } from './dto/workspace-response.dto';

@Injectable()
export class WorkspacesService {
  constructor(private readonly em: EntityManager) {}

  private async findWorkspaceById(id: bigint): Promise<Workspace> {
    const workspace = await this.em.findOne(
      Workspace,
      { id },
      { populate: ['owner'], filters: ['notDeleted'] },
    );
    if (!workspace) throw new NotFoundException('Workspace not found');
    return workspace;
  }

  private async getMembership(workspaceId: bigint, userId: bigint): Promise<WorkspaceMembership | null> {
    return this.em.findOne(WorkspaceMembership, {
      workspace: { id: workspaceId },
      user: { id: userId },
    });
  }

  private async requireMemberOrAdmin(workspaceId: bigint, user: User): Promise<WorkspaceMembership> {
    if (user.role === UserRole.ADMIN) {
      const membership = await this.getMembership(workspaceId, user.id);
      return membership ?? ({ role: WorkspaceRole.ADMIN } as WorkspaceMembership);
    }
    const membership = await this.getMembership(workspaceId, user.id);
    if (!membership) throw new ForbiddenException('Not a workspace member');
    return membership;
  }

  private async requireOwnerOrAdmin(workspaceId: bigint, user: User): Promise<void> {
    if (user.role === UserRole.ADMIN) return;
    const membership = await this.getMembership(workspaceId, user.id);
    if (!membership || membership.role !== WorkspaceRole.OWNER) {
      throw new ForbiddenException('Only workspace owner can perform this action');
    }
  }

  async createWorkspace(dto: { name: string; description?: string }, owner: User): Promise<WorkspaceResponseDto> {
    const workspace = new Workspace();
    workspace.name = dto.name;
    if (dto.description) workspace.description = dto.description;
    workspace.owner = owner;

    const membership = new WorkspaceMembership();
    membership.workspace = workspace;
    membership.user = owner;
    membership.role = WorkspaceRole.OWNER;

    await this.em.transactional(async (em) => {
      em.persist(workspace);
      em.persist(membership);
    });

    return WorkspaceResponseDto.fromEntity(workspace, WorkspaceRole.OWNER);
  }

  async listWorkspaces(user: User): Promise<WorkspaceResponseDto[]> {
    if (user.role === UserRole.ADMIN) {
      const workspaces = await this.em.find(
        Workspace,
        { deletedAt: null },
        { populate: ['owner'], orderBy: { createdAt: 'DESC' } },
      );
      const memberships = await this.em.find(WorkspaceMembership, {
        user: { id: user.id },
      });
      const roleMap = new Map(memberships.map((m) => [m.workspace.id.toString(), m.role]));
      return workspaces.map((w) =>
        WorkspaceResponseDto.fromEntity(w, roleMap.get(w.id.toString()) ?? WorkspaceRole.ADMIN),
      );
    }

    const memberships = await this.em.find(
      WorkspaceMembership,
      { user: { id: user.id } },
      { populate: ['workspace', 'workspace.owner'] },
    );

    return memberships
      .filter((m) => !m.workspace.deletedAt)
      .map((m) => WorkspaceResponseDto.fromEntity(m.workspace, m.role));
  }

  async getWorkspace(id: bigint, user: User): Promise<WorkspaceResponseDto> {
    const membership = await this.requireMemberOrAdmin(id, user);
    const workspace = await this.findWorkspaceById(id);
    return WorkspaceResponseDto.fromEntity(workspace, membership.role);
  }

  async updateWorkspace(id: bigint, dto: { name?: string; description?: string }, user: User): Promise<WorkspaceResponseDto> {
    await this.requireOwnerOrAdmin(id, user);
    const workspace = await this.findWorkspaceById(id);

    if (dto.name !== undefined) workspace.name = dto.name;
    if (dto.description !== undefined) workspace.description = dto.description;
    await this.em.flush();

    const membership = await this.getMembership(id, user.id);
    return WorkspaceResponseDto.fromEntity(workspace, membership?.role ?? WorkspaceRole.ADMIN);
  }

  async deleteWorkspace(id: bigint, user: User): Promise<void> {
    await this.requireOwnerOrAdmin(id, user);
    const workspace = await this.findWorkspaceById(id);
    workspace.deletedAt = new Date();
    await this.em.flush();
  }

  async getMembers(workspaceId: bigint, user: User): Promise<WorkspaceMemberDto[]> {
    await this.requireMemberOrAdmin(workspaceId, user);

    const memberships = await this.em.find(
      WorkspaceMembership,
      { workspace: { id: workspaceId } },
      { populate: ['user'] },
    );

    return memberships.map((m): WorkspaceMemberDto => ({
      id: m.user.id.toString(),
      email: m.user.email,
      name: m.user.name,
      avatarUrl: m.user.avatarUrl,
      role: m.role,
      joinedAt: m.createdAt,
    }));
  }

  async addMember(workspaceId: bigint, userId: bigint, role: WorkspaceRole, actor: User): Promise<WorkspaceMemberDto> {
    await this.requireOwnerOrAdmin(workspaceId, actor);
    const workspace = await this.findWorkspaceById(workspaceId);

    const targetUser = await this.em.findOne(User, { id: userId }, { filters: ['notDeleted'] });
    if (!targetUser) throw new NotFoundException('User not found');

    const existing = await this.getMembership(workspaceId, userId);
    if (existing) throw new ConflictException('User is already a workspace member');

    const membership = new WorkspaceMembership();
    membership.workspace = workspace;
    membership.user = targetUser;
    membership.role = role === WorkspaceRole.OWNER ? WorkspaceRole.MEMBER : role;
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

  async removeMember(workspaceId: bigint, userId: bigint, actor: User): Promise<void> {
    await this.requireOwnerOrAdmin(workspaceId, actor);

    const membership = await this.getMembership(workspaceId, userId);
    if (!membership) throw new NotFoundException('Membership not found');
    if (membership.role === WorkspaceRole.OWNER) {
      throw new ForbiddenException('Cannot remove workspace owner');
    }

    await this.em.removeAndFlush(membership);
  }

  async updateMemberRole(workspaceId: bigint, userId: bigint, role: WorkspaceRole, actor: User): Promise<WorkspaceMemberDto> {
    await this.requireOwnerOrAdmin(workspaceId, actor);

    const membership = await this.em.findOne(
      WorkspaceMembership,
      { workspace: { id: workspaceId }, user: { id: userId } },
      { populate: ['user'] },
    );
    if (!membership) throw new NotFoundException('Membership not found');
    if (membership.role === WorkspaceRole.OWNER) {
      throw new ForbiddenException('Cannot change owner role');
    }
    if (role === WorkspaceRole.OWNER) {
      throw new ForbiddenException('Cannot assign owner role');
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
}
