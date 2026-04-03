import { EventArgs, OptionalProps } from '@mikro-orm/core';
export declare enum UserRole {
    ADMIN = "ADMIN",
    MEMBER = "MEMBER"
}
export declare class User {
    [OptionalProps]?: 'role' | 'isActive' | 'createdAt' | 'updatedAt' | 'avatarUrl' | 'refreshTokenHash' | 'deletedAt';
    id: bigint;
    email: string;
    passwordHash: string;
    name: string;
    avatarUrl?: string;
    role: UserRole;
    isActive: boolean;
    refreshTokenHash?: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
    private _plainPassword?;
    setPassword(plain: string): void;
    hashPasswordIfNeeded(_args: EventArgs<User>): Promise<void>;
    verifyPassword(plain: string): Promise<boolean>;
    setRefreshToken(token: string): Promise<void>;
    verifyRefreshToken(token: string): Promise<boolean>;
    clearRefreshToken(): void;
}
