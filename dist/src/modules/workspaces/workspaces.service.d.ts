import { EntityManager } from '@mikro-orm/better-sqlite';
import { WorkspaceRole } from './entities/workspace-membership.entity';
import { User } from '../users/entities/user.entity';
import { WorkspaceResponseDto, WorkspaceMemberDto } from './dto/workspace-response.dto';
export declare class WorkspacesService {
    private readonly em;
    constructor(em: EntityManager);
    private findWorkspaceById;
    private getMembership;
    private requireMemberOrAdmin;
    private requireOwnerOrAdmin;
    createWorkspace(dto: {
        name: string;
        description?: string;
    }, owner: User): Promise<WorkspaceResponseDto>;
    listWorkspaces(user: User): Promise<WorkspaceResponseDto[]>;
    getWorkspace(id: bigint, user: User): Promise<WorkspaceResponseDto>;
    updateWorkspace(id: bigint, dto: {
        name?: string;
        description?: string;
    }, user: User): Promise<WorkspaceResponseDto>;
    deleteWorkspace(id: bigint, user: User): Promise<void>;
    getMembers(workspaceId: bigint, user: User): Promise<WorkspaceMemberDto[]>;
    addMember(workspaceId: bigint, userId: bigint, role: WorkspaceRole, actor: User): Promise<WorkspaceMemberDto>;
    removeMember(workspaceId: bigint, userId: bigint, actor: User): Promise<void>;
    updateMemberRole(workspaceId: bigint, userId: bigint, role: WorkspaceRole, actor: User): Promise<WorkspaceMemberDto>;
}
