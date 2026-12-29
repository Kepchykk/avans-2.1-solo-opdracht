import { IsString, IsNotEmpty } from 'class-validator';

export class ToevoegenDto {
  @IsString()
  @IsNotEmpty()
  titelId: string;
}