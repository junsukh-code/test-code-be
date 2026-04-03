import { OnApplicationBootstrap } from '@nestjs/common';
import { MikroORM } from '@mikro-orm/core';
export declare class SeedService implements OnApplicationBootstrap {
    private readonly orm;
    private readonly logger;
    constructor(orm: MikroORM);
    onApplicationBootstrap(): Promise<void>;
    seed(): Promise<void>;
}
