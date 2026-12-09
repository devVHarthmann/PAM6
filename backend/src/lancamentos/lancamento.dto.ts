import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { TipoLancamento } from './lancamento.entity.js';

export class LancamentoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  titulo!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descricao?: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(9999999999.99)
  valor!: number;

  @IsDateString({ strict: true })
  data!: string;

  @IsEnum(TipoLancamento)
  tipo!: TipoLancamento;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  categoria?: string;
}
