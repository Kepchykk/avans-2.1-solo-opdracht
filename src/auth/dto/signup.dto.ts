import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';
import { Rol } from '@prisma/client';

export class SignUpDto {
  @IsString()
  naam: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  wachtwoord: string;

  @IsEnum(Rol)
  rol: Rol;
}