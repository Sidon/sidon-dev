import { describe, expect, it } from 'vitest';

import {
  byMostRecent,
  formatDate,
  formatPeriod,
  isPartialDate,
} from '../../../src/core/domain/dates';

describe('isPartialDate', () => {
  it.each(['2016', '2025-01', '2015-01-21'])('aceita %s', (d) => {
    expect(isPartialDate(d)).toBe(true);
  });

  it.each(['16', '2025-1', '2025-13', '2015-01-32', 'jan 2025', ''])('rejeita "%s"', (d) => {
    expect(isPartialDate(d)).toBe(false);
  });
});

describe('formatDate', () => {
  it.each([
    ['2016', 'pt', '2016'],
    ['2025-01', 'pt', 'jan 2025'],
    ['2025-01', 'en', 'Jan 2025'],
    ['2015-01-21', 'pt', '21 jan 2015'],
    ['2015-01-21', 'en', 'Jan 21, 2015'],
  ] as const)('%s em %s → %s', (date, locale, expected) => {
    expect(formatDate(date, locale)).toBe(expected);
  });

  it('falha com data inválida, em vez de mostrar lixo', () => {
    expect(() => formatDate('2025/01', 'pt')).toThrow(/Data inválida/);
  });
});

describe('formatPeriod', () => {
  it('período em andamento', () => {
    expect(formatPeriod({ start: '2025-01' }, 'pt')).toBe('jan 2025 – o momento');
    expect(formatPeriod({ start: '2025-01' }, 'en')).toBe('Jan 2025 – Present');
  });

  it('período encerrado', () => {
    expect(formatPeriod({ start: '2023-11', end: '2024-12' }, 'en')).toBe('Nov 2023 – Dec 2024');
  });
});

describe('byMostRecent', () => {
  const item = (start: string, end?: string) => ({ period: { start, end } });

  it('em andamento vem primeiro; depois pelo fim mais recente', () => {
    const sorted = [item('2002-01', '2016-06'), item('2025-01'), item('1988-01', '2002-12')].sort(
      byMostRecent,
    );
    expect(sorted.map((i) => i.period.start)).toEqual(['2025-01', '2002-01', '1988-01']);
  });

  it('com o mesmo fim, desempata pelo início mais recente', () => {
    const sorted = [item('2020-01', '2022-05'), item('2021-01', '2022-05')].sort(byMostRecent);
    expect(sorted[0].period.start).toBe('2021-01');
  });
});
