import {
  Entity,
  PrimaryKey,
  Property,
  Enum,
  Filter,
  BeforeCreate,
  BeforeUpdate,
  EventArgs,
  BigIntType,
  OptionalProps,
} from '@mikro-orm/core';
import * as argon2 from 'argon2';

export enum UserRole {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
}

@Filter({ name: 'notDeleted', cond: { deletedAt: null } })
@Entity({ tableName: 'users' })
export class User {
  [OptionalProps]?: 'role' | 'isActive' | 'createdAt' | 'updatedAt' | 'avatarUrl' | 'refreshTokenHash' | 'deletedAt';

  @PrimaryKey({ type: BigIntType, autoincrement: true })
  id!: bigint;

  @Property({ unique: true })
  email!: string;

  @Property({ hidden: true })
  passwordHash!: string;

  @Property()
  name!: string;

  @Property({ nullable: true })
  avatarUrl?: string;

  @Enum(() => UserRole)
  role: UserRole = UserRole.MEMBER;

  @Property()
  isActive: boolean = true;

  @Property({ nullable: true, hidden: true })
  refreshTokenHash?: string;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @Property({ nullable: true })
  deletedAt?: Date;

  private _plainPassword?: string;

  setPassword(plain: string): void {
    this._plainPassword = plain;
    // Mark passwordHash to trigger the hook even if it was already set
    this.passwordHash = '__pending__';
  }

  @BeforeCreate()
  @BeforeUpdate()
  async hashPasswordIfNeeded(_args: EventArgs<User>): Promise<void> {
    if (this._plainPassword) {
      this.passwordHash = await argon2.hash(this._plainPassword, {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 4,
      });
      this._plainPassword = undefined;
    }
  }

  async verifyPassword(plain: string): Promise<boolean> {
    return argon2.verify(this.passwordHash, plain);
  }

  async setRefreshToken(token: string): Promise<void> {
    this.refreshTokenHash = await argon2.hash(token, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });
  }

  async verifyRefreshToken(token: string): Promise<boolean> {
    if (!this.refreshTokenHash) return false;
    return argon2.verify(this.refreshTokenHash, token);
  }

  clearRefreshToken(): void {
    this.refreshTokenHash = undefined;
  }
}
