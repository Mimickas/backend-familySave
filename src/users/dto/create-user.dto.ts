import { Type } from 'class-transformer';
import { IsEmail, IsString, IsNumber } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;

  @IsString()
  nom!: string;

  @IsString()
  prenom!: string;

  @Type(() => Number)
  @IsNumber()
  numero!: number;

  @IsString()
  date_naissance!: string;
}