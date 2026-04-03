import { OptionalProps } from '@mikro-orm/core';
import { List } from '../../lists/entities/list.entity';
import { User } from '../../users/entities/user.entity';
export declare class Card {
    [OptionalProps]?: 'createdAt' | 'updatedAt' | 'deletedAt' | 'position' | 'description' | 'assignee';
    id: bigint;
    title: string;
    description?: string;
    position: number;
    list: List;
    assignee?: User;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
