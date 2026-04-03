import {
  Entity,
  PrimaryKey,
  Property,
  ManyToOne,
  Filter,
  BigIntType,
  OptionalProps,
} from '@mikro-orm/core';
import { User } from '../../users/entities/user.entity';
import { Workspace } from '../../workspaces/entities/workspace.entity';

@Filter({ name: 'notDeleted', cond: { deletedAt: null } })
@Entity({ tableName: 'boards' })
export class Board {
  [OptionalProps]?: 'createdAt' | 'updatedAt' | 'description' | 'deletedAt';

  @PrimaryKey({ type: BigIntType, autoincrement: true })
  id!: bigint;

  @Property()
  title!: string;

  @Property({ nullable: true, columnType: 'text' })
  description?: string;

  @ManyToOne(() => User, { fieldName: 'owner_id' })
  owner!: User;

  @ManyToOne(() => Workspace, { fieldName: 'workspace_id' })
  workspace!: Workspace;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @Property({ nullable: true })
  deletedAt?: Date;
}
