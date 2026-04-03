import { Workspace } from '../entities/workspace.entity';
import { WorkspaceRole } from '../entities/workspace-membership.entity';

export class WorkspaceResponseDto {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  role: WorkspaceRole;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(workspace: Workspace, role: WorkspaceRole): WorkspaceResponseDto {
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

export class WorkspaceMemberDto {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: WorkspaceRole;
  joinedAt: Date;
}
