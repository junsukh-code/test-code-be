import { IsInt, IsString, Min } from 'class-validator';

export class MoveCardDto {
  @IsString()
  listId!: string;

  @IsInt()
  @Min(0)
  position!: number;
}
