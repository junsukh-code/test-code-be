import { OptionalProps } from '@mikro-orm/core';
import { User } from '../../users/entities/user.entity';
import { Workspace } from '../../workspaces/entities/workspace.entity';
export declare enum InvitationStatus {
    PENDING = "PENDING",
    ACCEPTED = "ACCEPTED",
    DECLINED = "DECLINED"
}
export declare class Invitation {
    [OptionalProps]?: 'createdAt' | 'status';
    id: bigint;
    workspace: Workspace;
    email: string;
    invitedBy: User;
    status: InvitationStatus;
    token: string;
    createdAt: Date;
    expiresAt: Date;
}
