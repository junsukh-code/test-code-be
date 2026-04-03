import { EntityManager } from '@mikro-orm/better-sqlite';
import { User } from '../users/entities/user.entity';
import { InvitationResponseDto } from './dto/invitation-response.dto';
export declare class InvitationsService {
    private readonly em;
    constructor(em: EntityManager);
    private requireWorkspaceOwnerOrAdmin;
    createInvitation(workspaceId: bigint, email: string, invitedBy: User): Promise<InvitationResponseDto>;
    listWorkspaceInvitations(workspaceId: bigint, user: User): Promise<InvitationResponseDto[]>;
    listMyInvitations(user: User): Promise<InvitationResponseDto[]>;
    acceptInvitation(invitationId: bigint, user: User): Promise<InvitationResponseDto>;
    declineInvitation(invitationId: bigint, user: User): Promise<InvitationResponseDto>;
    revokeInvitation(invitationId: bigint, user: User): Promise<void>;
}
