import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { User } from '../users/entities/user.entity';
import { WorkspaceRole } from './entities/workspace-membership.entity';
export declare class WorkspacesController {
    private readonly workspacesService;
    constructor(workspacesService: WorkspacesService);
    createWorkspace(dto: CreateWorkspaceDto, user: User): Promise<import("./dto/workspace-response.dto").WorkspaceResponseDto>;
    listWorkspaces(user: User): Promise<import("./dto/workspace-response.dto").WorkspaceResponseDto[]>;
    getWorkspace(id: string, user: User): Promise<import("./dto/workspace-response.dto").WorkspaceResponseDto>;
    updateWorkspace(id: string, dto: UpdateWorkspaceDto, user: User): Promise<import("./dto/workspace-response.dto").WorkspaceResponseDto>;
    deleteWorkspace(id: string, user: User): Promise<void>;
    getMembers(id: string, user: User): Promise<import("./dto/workspace-response.dto").WorkspaceMemberDto[]>;
    addMember(id: string, body: {
        userId: string;
        role?: WorkspaceRole;
    }, user: User): Promise<import("./dto/workspace-response.dto").WorkspaceMemberDto>;
    updateMemberRole(id: string, userId: string, body: {
        role: WorkspaceRole;
    }, user: User): Promise<import("./dto/workspace-response.dto").WorkspaceMemberDto>;
    removeMember(id: string, userId: string, user: User): Promise<void>;
}
