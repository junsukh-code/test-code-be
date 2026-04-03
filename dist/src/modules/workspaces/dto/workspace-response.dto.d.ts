import { Workspace } from '../entities/workspace.entity';
import { WorkspaceRole } from '../entities/workspace-membership.entity';
export declare class WorkspaceResponseDto {
    id: string;
    name: string;
    description?: string;
    ownerId: string;
    role: WorkspaceRole;
    createdAt: Date;
    updatedAt: Date;
    static fromEntity(workspace: Workspace, role: WorkspaceRole): WorkspaceResponseDto;
}
export declare class WorkspaceMemberDto {
    id: string;
    email: string;
    name: string;
    avatarUrl?: string;
    role: WorkspaceRole;
    joinedAt: Date;
}
