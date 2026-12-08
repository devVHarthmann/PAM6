import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  IsInt,
  Min,
  Max,
  IsIn,
} from 'class-validator';

export class CriarCompromissoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  titulo!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descricao?: string;

  @IsDateString()
  inicio!: string;

  @IsDateString()
  fim!: string;

  @IsOptional()
  @IsIn(['agendado', 'concluido', 'cancelado'])
  status?: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  localizacao?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(40320)
  lembreteMinutos?: number;
}
