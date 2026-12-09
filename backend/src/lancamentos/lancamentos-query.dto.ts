import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { DateRangeQueryDto } from '../common/list-query.dto.js';
import { TipoLancamento } from './lancamento.entity.js';

export class LancamentosQueryDto extends DateRangeQueryDto {
  @IsOptional()
  @IsEnum(TipoLancamento)
  tipo?: TipoLancamento;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  categoria?: string;
}
