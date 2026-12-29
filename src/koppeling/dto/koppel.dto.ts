import { IsInt, IsPositive } from 'class-validator';

export class KoppelDto {
  @IsInt()
  @IsPositive()
  docentId: number;
}