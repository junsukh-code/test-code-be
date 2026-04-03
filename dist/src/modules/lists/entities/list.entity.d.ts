import { OptionalProps } from '@mikro-orm/core';
import { Board } from '../../boards/entities/board.entity';
export declare class List {
    [OptionalProps]?: 'createdAt' | 'updatedAt' | 'deletedAt' | 'position';
    id: bigint;
    title: string;
    position: number;
    board: Board;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
