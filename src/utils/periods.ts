import type { DayOfWeek, LocalDate } from '@/types/domain';

import { addDays, endOfMonth, startOfMonth, startOfWeek } from './time';

export type Period = 'day' | 'week' | 'month' | 'sixMonths';

export function periodRange(period: Period, anchor: LocalDate, weekStartsOn: DayOfWeek): { from: LocalDate; to: LocalDate } {
  if (period === 'day') return { from: anchor, to: anchor };
  if (period === 'week') {
    const from = startOfWeek(anchor, weekStartsOn);
    return { from, to: addDays(from, 6) };
  }
  if (period === 'sixMonths') return { from: startOfMonth(shiftAnchor('month', anchor, -5)), to: endOfMonth(anchor) };
  return { from: startOfMonth(anchor), to: endOfMonth(anchor) };
}

/** Move the anchor one period forward/back. Months clamp to day 1 (no overflow). */
export function shiftAnchor(period: Period, anchor: LocalDate, dir: number): LocalDate {
  if (period === 'day') return addDays(anchor, dir);
  if (period === 'week') return addDays(anchor, 7 * dir);
  const months = period === 'sixMonths' ? 6 * dir : dir;
  const [y, m] = anchor.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + months, 1)).toISOString().slice(0, 10);
}

export interface Bucket {
  key: string;
  from: LocalDate;
  to: LocalDate;
}

/**
 * Chart buckets for a period: days for a week, weeks (clipped to the month)
 * for a month, and calendar months for six months.
 */
export function periodBuckets(period: Period, from: LocalDate, to: LocalDate, weekStartsOn: DayOfWeek): Bucket[] {
  const out: Bucket[] = [];
  if (period === 'day' || period === 'week') {
    for (let d = from; d <= to; d = addDays(d, 1)) out.push({ key: d, from: d, to: d });
  } else if (period === 'month') {
    for (let w = startOfWeek(from, weekStartsOn); w <= to; w = addDays(w, 7)) {
      const end = addDays(w, 6);
      out.push({ key: w, from: w < from ? from : w, to: end > to ? to : end });
    }
  } else {
    for (let m = startOfMonth(from); m <= to; m = shiftAnchor('month', m, 1)) out.push({ key: m, from: m, to: endOfMonth(m) });
  }
  return out;
}
