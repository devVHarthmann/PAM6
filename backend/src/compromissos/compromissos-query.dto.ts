import { IsIn, IsOptional } from 'class-validator';
import { DateRangeQueryDto } from '../common/list-query.dto.js';

export class CompromissosQueryDto extends DateRangeQueryDto {
  @IsOptional()
  @IsIn(['agendado', 'concluido', 'cancelado'])
  status?: string;
}
