import { IsOptional, IsString, IsNumberString } from 'class-validator';

export class CatalogusQueryDto {
  @IsOptional() @IsString() niveau?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() onderwerp?: string; // matcht tegen de themas-array
  @IsOptional() @IsString() lengte?: string;
  @IsOptional() @IsNumberString() page?: string;
  @IsOptional() @IsNumberString() limit?: string;
}