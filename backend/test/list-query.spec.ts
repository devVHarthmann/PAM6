import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from '@jest/globals';
import { DateRangeQueryDto } from '../src/common/list-query.dto.js';
import { inclusiveDateEnd } from '../src/common/list-query.util.js';

describe('List query filters', () => {
  it('accepts date-only ranges and transforms pagination values', async () => {
    const query = plainToInstance(DateRangeQueryDto, {
      page: '2',
      limit: '50',
      from: '2028-02-29',
      to: '2028-03-01',
    });

    expect(await validate(query)).toHaveLength(0);
    expect(query.page).toBe(2);
    expect(query.limit).toBe(50);
  });

  it('rejects timestamps as range filters', async () => {
    const query = plainToInstance(DateRangeQueryDto, {
      from: '2028-03-01T10:00:00Z',
    });

    expect(await validate(query)).not.toHaveLength(0);
  });

  it('uses the following UTC date as the exclusive upper bound', () => {
    expect(inclusiveDateEnd('2028-02-29')).toBe('2028-03-01T00:00:00.000Z');
  });
});
