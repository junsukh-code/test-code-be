import { Invitation, InvitationStatus } from '../entities/invitation.entity';

export class InvitationResponseDto {
  id: string;
  workspaceId: string;
  workspaceName: string;
  email: string;
  invitedByName: string;
  status: InvitationStatus;
  createdAt: Date;
  expiresAt: Date;

  static fromEntity(invitation: Invitation): InvitationResponseDto {
    const dto = new InvitationResponseDto();
    dto.id = invitation.id.toString();
    dto.workspaceId = invitation.workspace.id.toString();
    dto.workspaceName = invitation.workspace.name;
    dto.email = invitation.email;
    dto.invitedByName = invitation.invitedBy.name;
    dto.status = invitation.status;
    dto.createdAt = invitation.createdAt;
    dto.expiresAt = invitation.expiresAt;
    return dto;
  }
}
