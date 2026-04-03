import { IsInt, Min } from 'class-validator';

export class ReorderListDto {
  @IsInt()
  @Min(0)
  position!: number;
}
