import { Type } from 'class-transformer';
import { IsEmail, IsString, IsNumber, IsNotEmpty, IsPhoneNumber } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;

  @IsString()
  nom!: string;

  @IsString()
  prenom!: string;

  @IsNotEmpty({ message: 'Le numéro est requis' })
  @IsPhoneNumber(undefined, { message: 'Numéro de téléphone invalide' })
  numero!: string; 
  
  @IsString()
  date_naissance!: string;
}