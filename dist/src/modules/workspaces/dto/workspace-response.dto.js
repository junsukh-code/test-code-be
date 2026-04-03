"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspaceMemberDto = exports.WorkspaceResponseDto = void 0;
class WorkspaceResponseDto {
    static fromEntity(workspace, role) {
        const dto = new WorkspaceResponseDto();
        dto.id = workspace.id.toString();
        dto.name = workspace.name;
        dto.description = workspace.description;
        dto.ownerId = workspace.owner.id.toString();
        dto.role = role;
        dto.createdAt = workspace.createdAt;
        dto.updatedAt = workspace.updatedAt;
        return dto;
    }
}
exports.WorkspaceResponseDto = WorkspaceResponseDto;
class WorkspaceMemberDto {
}
exports.WorkspaceMemberDto = WorkspaceMemberDto;
//# sourceMappingURL=workspace-response.dto.js.map