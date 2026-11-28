import type { Locale } from './locale';

/**
 * Data parcial no formato ISO: `AAAA`, `AAAA-MM` ou `AAAA-MM-DD`.
 * O currículo tem datas com precisões diferentes (só o ano, mês e ano, dia exato).
 */
export type PartialDate = string;

export interface Period {
  start: PartialDate;
  /** Ausente quando o período continua em andamento. */
  end?: PartialDate;
}

const PARTIAL_DATE = /^(\d{4})(?:-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?)?$/;

const MONTHS: Record<Locale, readonly string[]> = {
  pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const PRESENT: Record<Locale, string> = { pt: 'o momento', en: 'Present' };

export function isPartialDate(value: string): boolean {
  return PARTIAL_DATE.test(value);
}

function parts(date: PartialDate): { year: string; month?: number; day?: number } {
  const m = PARTIAL_DATE.exec(date);
  if (!m) throw new Error(`Data inválida: "${date}" (use AAAA, AAAA-MM ou AAAA-MM-DD)`);
  return {
    year: m[1],
    month: m[2] ? Number(m[2]) : undefined,
    day: m[3] ? Number(m[3]) : undefined,
  };
}

/** "2025-01" → "jan 2025" (pt) ou "Jan 2025" (en); "2015-01-21" → "21 jan 2015" ou "Jan 21, 2015". */
export function formatDate(date: PartialDate, locale: Locale): string {
  const { year, month, day } = parts(date);
  if (month === undefined) return year;
  const name = MONTHS[locale][month - 1];
  if (day === undefined) return `${name} ${year}`;
  return locale === 'pt' ? `${day} ${name} ${year}` : `${name} ${day}, ${year}`;
}

/** "jan 2025 – o momento", "Nov 2023 – Dec 2024". */
export function formatPeriod(period: Period, locale: Locale): string {
  const end = period.end ? formatDate(period.end, locale) : PRESENT[locale];
  return `${formatDate(period.start, locale)} – ${end}`;
}

/**
 * Compara datas parciais como texto: o formato ISO já ordena certo,
 * e uma data menos precisa vem antes ("2015" < "2015-01").
 */
export function compareDates(a: PartialDate, b: PartialDate): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Ordena do período mais recente para o mais antigo; em andamento vem primeiro. */
export function byMostRecent<T extends { period: Period }>(a: T, b: T): number {
  const end = (p: Period) => p.end ?? '9999';
  return compareDates(end(b.period), end(a.period)) || compareDates(b.period.start, a.period.start);
}
