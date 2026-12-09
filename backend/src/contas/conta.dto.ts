import { Type } from 'class-transformer';
import {
  IsBoolean,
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
import { TipoConta } from './conta.entity.js';

export class ContaDto {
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
  vencimento!: string;

  @IsOptional()
  @IsEnum(TipoConta)
  tipo?: TipoConta;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  categoria?: string;

  @IsOptional()
  @IsBoolean()
  recorrenteMensal?: boolean;

  @IsOptional()
  @IsDateString({ strict: true })
  recorrenciaTerminaEm?: string;
}

export class PagamentoContaDto {
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(9999999999.99)
  valor!: number;

  @IsOptional()
  @IsDateString()
  pagoEm?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  metodo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  observacao?: string;
}
