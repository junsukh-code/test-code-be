import { OptionalProps } from '@mikro-orm/core';
import { User } from '../../users/entities/user.entity';
import { Workspace } from './workspace.entity';
export declare enum WorkspaceRole {
    OWNER = "OWNER",
    ADMIN = "ADMIN",
    MEMBER = "MEMBER"
}
export declare class WorkspaceMembership {
    [OptionalProps]?: 'createdAt' | 'role';
    id: bigint;
    workspace: Workspace;
    user: User;
    role: WorkspaceRole;
    createdAt: Date;
}
