import {
  Entity,
  PrimaryKey,
  Property,
  ManyToOne,
  Filter,
  BigIntType,
  OptionalProps,
} from '@mikro-orm/core';
import { Card } from '../../cards/entities/card.entity';
import { User } from '../../users/entities/user.entity';

@Filter({ name: 'notDeleted', cond: { deletedAt: null } })
@Entity({ tableName: 'comments' })
export class Comment {
  [OptionalProps]?: 'createdAt' | 'updatedAt' | 'deletedAt';

  @PrimaryKey({ type: BigIntType, autoincrement: true })
  id!: bigint;

  @Property({ columnType: 'text' })
  content!: string;

  @ManyToOne(() => Card, { fieldName: 'card_id' })
  card!: Card;

  @ManyToOne(() => User, { fieldName: 'author_id' })
  author!: User;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @Property({ nullable: true })
  deletedAt?: Date;
}
