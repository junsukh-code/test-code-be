import { OptionalProps } from '@mikro-orm/core';
import { Card } from '../../cards/entities/card.entity';
import { User } from '../../users/entities/user.entity';
export declare class Comment {
    [OptionalProps]?: 'createdAt' | 'updatedAt' | 'deletedAt';
    id: bigint;
    content: string;
    card: Card;
    author: User;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
