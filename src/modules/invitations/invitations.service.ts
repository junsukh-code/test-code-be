import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/better-sqlite';
import { randomBytes } from 'crypto';
import { Invitation, InvitationStatus } from './entities/invitation.entity';
import { Workspace } from '../workspaces/entities/workspace.entity';
import { WorkspaceMembership, WorkspaceRole } from '../workspaces/entities/workspace-membership.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { InvitationResponseDto } from './dto/invitation-response.dto';

@Injectable()
export class InvitationsService {
  constructor(private readonly em: EntityManager) {}

  private async requireWorkspaceOwnerOrAdmin(workspaceId: bigint, user: User): Promise<void> {
    if (user.role === UserRole.ADMIN) return;
    const membership = await this.em.findOne(WorkspaceMembership, {
      workspace: { id: workspaceId },
      user: { id: user.id },
    });
    if (!membership || (membership.role !== WorkspaceRole.OWNER && membership.role !== WorkspaceRole.ADMIN)) {
      throw new ForbiddenException('Only workspace owner or admin can manage invitations');
    }
  }

  async createInvitation(workspaceId: bigint, email: string, invitedBy: User): Promise<InvitationResponseDto> {
    await this.requireWorkspaceOwnerOrAdmin(workspaceId, invitedBy);

    const workspace = await this.em.findOne(Workspace, { id: workspaceId }, { filters: ['notDeleted'] });
    if (!workspace) throw new NotFoundException('Workspace not found');

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user is already a member
    const existingUser = await this.em.findOne(User, { email: normalizedEmail }, { filters: ['notDeleted'] });
    if (existingUser) {
      const existingMembership = await this.em.findOne(WorkspaceMembership, {
        workspace: { id: workspaceId },
        user: { id: existingUser.id },
      });
      if (existingMembership) throw new ConflictException('User is already a workspace member');
    }

    // Check for pending invitation
    const existingInvitation = await this.em.findOne(Invitation, {
      workspace: { id: workspaceId },
      email: normalizedEmail,
      status: InvitationStatus.PENDING,
    });
    if (existingInvitation) throw new ConflictException('Invitation already pending for this email');

    const invitation = new Invitation();
    invitation.workspace = workspace;
    invitation.email = normalizedEmail;
    invitation.invitedBy = invitedBy;
    invitation.token = randomBytes(32).toString('hex');
    invitation.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await this.em.persistAndFlush(invitation);

    // Populate for response
    await this.em.populate(invitation, ['workspace', 'invitedBy']);

    return InvitationResponseDto.fromEntity(invitation);
  }

  async listWorkspaceInvitations(workspaceId: bigint, user: User): Promise<InvitationResponseDto[]> {
    await this.requireWorkspaceOwnerOrAdmin(workspaceId, user);

    const invitations = await this.em.find(
      Invitation,
      { workspace: { id: workspaceId }, status: InvitationStatus.PENDING },
      { populate: ['workspace', 'invitedBy'], orderBy: { createdAt: 'DESC' } },
    );

    return invitations.map((inv) => InvitationResponseDto.fromEntity(inv));
  }

  async listMyInvitations(user: User): Promise<InvitationResponseDto[]> {
    const invitations = await this.em.find(
      Invitation,
      { email: user.email, status: InvitationStatus.PENDING },
      { populate: ['workspace', 'invitedBy'], orderBy: { createdAt: 'DESC' } },
    );

    return invitations
      .filter((inv) => inv.expiresAt > new Date())
      .map((inv) => InvitationResponseDto.fromEntity(inv));
  }

  async acceptInvitation(invitationId: bigint, user: User): Promise<InvitationResponseDto> {
    const invitation = await this.em.findOne(
      Invitation,
      { id: invitationId },
      { populate: ['workspace', 'invitedBy'] },
    );
    if (!invitation) throw new NotFoundException('Invitation not found');
    if (invitation.email !== user.email) throw new ForbiddenException('This invitation is not for you');
    if (invitation.status !== InvitationStatus.PENDING) throw new ConflictException('Invitation already responded to');
    if (invitation.expiresAt < new Date()) throw new ConflictException('Invitation has expired');

    await this.em.transactional(async (em) => {
      invitation.status = InvitationStatus.ACCEPTED;

      const membership = new WorkspaceMembership();
      membership.workspace = invitation.workspace;
      membership.user = user;
      membership.role = WorkspaceRole.MEMBER;

      em.persist(membership);
    });

    return InvitationResponseDto.fromEntity(invitation);
  }

  async declineInvitation(invitationId: bigint, user: User): Promise<InvitationResponseDto> {
    const invitation = await this.em.findOne(
      Invitation,
      { id: invitationId },
      { populate: ['workspace', 'invitedBy'] },
    );
    if (!invitation) throw new NotFoundException('Invitation not found');
    if (invitation.email !== user.email) throw new ForbiddenException('This invitation is not for you');
    if (invitation.status !== InvitationStatus.PENDING) throw new ConflictException('Invitation already responded to');

    invitation.status = InvitationStatus.DECLINED;
    await this.em.flush();

    return InvitationResponseDto.fromEntity(invitation);
  }

  async revokeInvitation(invitationId: bigint, user: User): Promise<void> {
    const invitation = await this.em.findOne(
      Invitation,
      { id: invitationId },
      { populate: ['workspace'] },
    );
    if (!invitation) throw new NotFoundException('Invitation not found');

    await this.requireWorkspaceOwnerOrAdmin(invitation.workspace.id, user);

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new ConflictException('Can only revoke pending invitations');
    }

    await this.em.removeAndFlush(invitation);
  }
}
