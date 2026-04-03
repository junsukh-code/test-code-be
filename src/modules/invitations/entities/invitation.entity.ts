import {
  Entity,
  PrimaryKey,
  Property,
  ManyToOne,
  Enum,
  BigIntType,
  OptionalProps,
} from '@mikro-orm/core';
import { User } from '../../users/entities/user.entity';
import { Workspace } from '../../workspaces/entities/workspace.entity';

export enum InvitationStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
}

@Entity({ tableName: 'invitations' })
export class Invitation {
  [OptionalProps]?: 'createdAt' | 'status';

  @PrimaryKey({ type: BigIntType, autoincrement: true })
  id!: bigint;

  @ManyToOne(() => Workspace, { fieldName: 'workspace_id' })
  workspace!: Workspace;

  @Property()
  email!: string;

  @ManyToOne(() => User, { fieldName: 'invited_by_id' })
  invitedBy!: User;

  @Enum({ items: () => InvitationStatus, default: InvitationStatus.PENDING })
  status: InvitationStatus = InvitationStatus.PENDING;

  @Property({ unique: true })
  token!: string;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property()
  expiresAt!: Date;
}
