"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvitationResponseDto = void 0;
class InvitationResponseDto {
    static fromEntity(invitation) {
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
exports.InvitationResponseDto = InvitationResponseDto;
//# sourceMappingURL=invitation-response.dto.js.map