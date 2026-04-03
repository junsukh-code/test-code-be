import { Invitation, InvitationStatus } from '../entities/invitation.entity';
export declare class InvitationResponseDto {
    id: string;
    workspaceId: string;
    workspaceName: string;
    email: string;
    invitedByName: string;
    status: InvitationStatus;
    createdAt: Date;
    expiresAt: Date;
    static fromEntity(invitation: Invitation): InvitationResponseDto;
}
