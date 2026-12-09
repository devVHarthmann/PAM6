import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { DateRangeQueryDto } from '../common/list-query.dto.js';
import { TipoConta } from './conta.entity.js';

export class ContasQueryDto extends DateRangeQueryDto {
  @IsOptional()
  @IsEnum(TipoConta)
  tipo?: TipoConta;

  @IsOptional()
  @IsIn(['pendente', 'paga', 'cancelada', 'atrasada'])
  status?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  categoria?: string;
}
