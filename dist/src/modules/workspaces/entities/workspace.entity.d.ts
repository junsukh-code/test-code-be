import { OptionalProps } from '@mikro-orm/core';
import { User } from '../../users/entities/user.entity';
export declare class Workspace {
    [OptionalProps]?: 'createdAt' | 'updatedAt' | 'description' | 'deletedAt';
    id: bigint;
    name: string;
    description?: string;
    owner: User;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
