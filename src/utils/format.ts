import type { CurrencyTotals } from './money';
import { formatMoney } from './money';

/** Render per-currency totals without ever summing across currencies. */
export function formatCurrencyTotals(totals: CurrencyTotals, fallbackCurrency = 'GBP'): string {
  const entries = Object.entries(totals);
  if (!entries.length) return formatMoney('0', fallbackCurrency);
  return entries.map(([cur, amt]) => formatMoney(amt, cur)).join(' · ');
}

export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 5) return 'Working late';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function formatDate(date: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatClock(ms: number, timeZone?: string): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(new Date(ms));
}

/** "24–30 Nov", or "28 Nov – 4 Dec" across months. */
export function weekRangeLabel(from: string, to: string): string {
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  return sameMonth
    ? `${Number(from.slice(8))}–${formatDate(to, { day: 'numeric', month: 'short' })}`
    : `${formatDate(from, { day: 'numeric', month: 'short' })} – ${formatDate(to, { day: 'numeric', month: 'short' })}`;
}

export const hoursLabel = (seconds: number) => {
  const h = seconds / 3600;
  return `${Number.isInteger(h) ? h : h.toFixed(1)} hr${h === 1 ? '' : 's'}`;
};
