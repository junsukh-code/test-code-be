import {
  Entity,
  PrimaryKey,
  Property,
  ManyToOne,
  Filter,
  BigIntType,
  OptionalProps,
} from '@mikro-orm/core';
import { List } from '../../lists/entities/list.entity';
import { User } from '../../users/entities/user.entity';

@Filter({ name: 'notDeleted', cond: { deletedAt: null } })
@Entity({ tableName: 'cards' })
export class Card {
  [OptionalProps]?: 'createdAt' | 'updatedAt' | 'deletedAt' | 'position' | 'description' | 'assignee';

  @PrimaryKey({ type: BigIntType, autoincrement: true })
  id!: bigint;

  @Property()
  title!: string;

  @Property({ nullable: true, columnType: 'text' })
  description?: string;

  @Property()
  position: number = 0;

  @ManyToOne(() => List, { fieldName: 'list_id' })
  list!: List;

  @ManyToOne(() => User, { fieldName: 'assignee_id', nullable: true })
  assignee?: User;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @Property({ nullable: true })
  deletedAt?: Date;
}
