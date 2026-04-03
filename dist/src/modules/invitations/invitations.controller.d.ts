import { InvitationsService } from './invitations.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { User } from '../users/entities/user.entity';
export declare class InvitationsController {
    private readonly invitationsService;
    constructor(invitationsService: InvitationsService);
    createInvitation(dto: CreateInvitationDto, user: User): Promise<import("./dto/invitation-response.dto").InvitationResponseDto>;
    listMyInvitations(user: User): Promise<import("./dto/invitation-response.dto").InvitationResponseDto[]>;
    listWorkspaceInvitations(workspaceId: string, user: User): Promise<import("./dto/invitation-response.dto").InvitationResponseDto[]>;
    acceptInvitation(id: string, user: User): Promise<import("./dto/invitation-response.dto").InvitationResponseDto>;
    declineInvitation(id: string, user: User): Promise<import("./dto/invitation-response.dto").InvitationResponseDto>;
    revokeInvitation(id: string, user: User): Promise<void>;
}
