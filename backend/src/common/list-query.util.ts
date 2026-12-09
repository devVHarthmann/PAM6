import { BadRequestException } from '@nestjs/common';
import type { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { DateRangeQueryDto, ListQueryDto } from './list-query.dto.js';

export async function executeListQuery<T extends ObjectLiteral>(
  query: SelectQueryBuilder<T>,
  filters: ListQueryDto & Partial<Pick<DateRangeQueryDto, 'from' | 'to'>>,
) {
  if (filters.from && filters.to && filters.from > filters.to) {
    throw new BadRequestException('A data inicial deve preceder a data final.');
  }

  const page = filters.page;
  const limit = filters.limit;
  const [data, total] = await query
    .skip((page - 1) * limit)
    .take(limit)
    .getManyAndCount();

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export function inclusiveDateEnd(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString();
}
