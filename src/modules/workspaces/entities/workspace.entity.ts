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

@Filter({ name: 'notDeleted', cond: { deletedAt: null } })
@Entity({ tableName: 'workspaces' })
export class Workspace {
  [OptionalProps]?: 'createdAt' | 'updatedAt' | 'description' | 'deletedAt';

  @PrimaryKey({ type: BigIntType, autoincrement: true })
  id!: bigint;

  @Property()
  name!: string;

  @Property({ nullable: true, columnType: 'text' })
  description?: string;

  @ManyToOne(() => User, { fieldName: 'owner_id' })
  owner!: User;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @Property({ nullable: true })
  deletedAt?: Date;
}
