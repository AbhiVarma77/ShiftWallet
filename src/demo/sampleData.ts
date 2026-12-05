/**
 * Demo data for marketing previews only (the landing-page phone mockup).
 * Never read by the app's real screens.
 */
import { brand } from '@/theme/tokens';

export const DEMO_EMPLOYERS = [
  { name: 'Corner Café', color: brand.navy, rate: '11.40' },
  { name: 'Northside Warehouse', color: brand.green, rate: '12.55' },
  { name: 'City Events Co.', color: brand.amber, rate: '12.00' },
] as const;

export const DEMO_WEEK = {
  label: '24–30 Nov',
  total: '358.30',
  hours: 30,
  /** Share of the week's pay per employer (Café, Warehouse, Events). */
  split: [136.8, 125.5, 96.0],
  shifts: [
    { employer: 2, meta: 'Sat 29 · 12:00–20:00', amount: '96.00' },
    { employer: 1, meta: 'Fri 28 · 18:00–23:00', amount: '62.75' },
    { employer: 0, meta: 'Thu 27 · 10:00–16:00', amount: '68.40' },
  ],
} as const;
