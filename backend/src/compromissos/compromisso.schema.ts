import { IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CriarCompromissoDto {
  @IsString()
  @IsNotEmpty()
  titulo!: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsDateString()
  inicio!: string;

  @IsDateString()
  fim!: string;
}
