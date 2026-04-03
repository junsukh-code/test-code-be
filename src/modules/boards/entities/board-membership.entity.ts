import {
  Entity,
  PrimaryKey,
  ManyToOne,
  Property,
  Unique,
  BigIntType,
  OptionalProps,
} from '@mikro-orm/core';
import { User } from '../../users/entities/user.entity';
import { Board } from './board.entity';

@Unique({ properties: ['board', 'user'] })
@Entity({ tableName: 'board_memberships' })
export class BoardMembership {
  [OptionalProps]?: 'createdAt';

  @PrimaryKey({ type: BigIntType, autoincrement: true })
  id!: bigint;

  @ManyToOne(() => Board, { fieldName: 'board_id' })
  board!: Board;

  @ManyToOne(() => User, { fieldName: 'user_id' })
  user!: User;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}
