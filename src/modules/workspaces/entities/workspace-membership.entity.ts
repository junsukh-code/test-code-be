import {
  Entity,
  PrimaryKey,
  ManyToOne,
  Property,
  Unique,
  Enum,
  BigIntType,
  OptionalProps,
} from '@mikro-orm/core';
import { User } from '../../users/entities/user.entity';
import { Workspace } from './workspace.entity';

export enum WorkspaceRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
}

@Unique({ properties: ['workspace', 'user'] })
@Entity({ tableName: 'workspace_memberships' })
export class WorkspaceMembership {
  [OptionalProps]?: 'createdAt' | 'role';

  @PrimaryKey({ type: BigIntType, autoincrement: true })
  id!: bigint;

  @ManyToOne(() => Workspace, { fieldName: 'workspace_id' })
  workspace!: Workspace;

  @ManyToOne(() => User, { fieldName: 'user_id' })
  user!: User;

  @Enum({ items: () => WorkspaceRole, default: WorkspaceRole.MEMBER })
  role: WorkspaceRole = WorkspaceRole.MEMBER;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}
