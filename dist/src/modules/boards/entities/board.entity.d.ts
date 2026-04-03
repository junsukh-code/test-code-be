import { OptionalProps } from '@mikro-orm/core';
import { User } from '../../users/entities/user.entity';
import { Workspace } from '../../workspaces/entities/workspace.entity';
export declare class Board {
    [OptionalProps]?: 'createdAt' | 'updatedAt' | 'description' | 'deletedAt';
    id: bigint;
    title: string;
    description?: string;
    owner: User;
    workspace: Workspace;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
