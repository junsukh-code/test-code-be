import { OptionalProps } from '@mikro-orm/core';
import { User } from '../../users/entities/user.entity';
import { Board } from './board.entity';
export declare class BoardMembership {
    [OptionalProps]?: 'createdAt';
    id: bigint;
    board: Board;
    user: User;
    createdAt: Date;
}
