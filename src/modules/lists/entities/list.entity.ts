import {
  Entity,
  PrimaryKey,
  Property,
  ManyToOne,
  Filter,
  BigIntType,
  OptionalProps,
} from '@mikro-orm/core';
import { Board } from '../../boards/entities/board.entity';

@Filter({ name: 'notDeleted', cond: { deletedAt: null } })
@Entity({ tableName: 'lists' })
export class List {
  [OptionalProps]?: 'createdAt' | 'updatedAt' | 'deletedAt' | 'position';

  @PrimaryKey({ type: BigIntType, autoincrement: true })
  id!: bigint;

  @Property()
  title!: string;

  @Property()
  position: number = 0;

  @ManyToOne(() => Board, { fieldName: 'board_id' })
  board!: Board;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @Property({ nullable: true })
  deletedAt?: Date;
}
