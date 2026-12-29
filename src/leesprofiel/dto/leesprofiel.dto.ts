import { IsString, IsNotEmpty } from 'class-validator';

export class LeesprofielDto {
  @IsString()
  @IsNotEmpty()
  taalniveau: string;

  @IsString()
  @IsNotEmpty()
  genre: string;

  @IsString()
  @IsNotEmpty()
  onderwerp: string;

  @IsString()
  @IsNotEmpty()
  lengte: string;

  @IsString()
  @IsNotEmpty()
  leesdoel: string;
}