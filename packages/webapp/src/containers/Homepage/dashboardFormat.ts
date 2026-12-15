import { formattedAmount } from '@/utils';

export type DashboardAmountFormatter = (amount: number) => string;

export function formatDashboardAmount(
  amount: number | null | undefined,
  currencyCode = 'USD',
): string {
  return formattedAmount(amount, currencyCode);
}

export function createCompactCurrencyFormatter(
  currencyCode: string,
  locale = 'en-US',
) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format;
}

export function createWholeDollarFormatter(locale: string) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format;
}

export const chartTick = {
  fill: 'var(--homepage-muted)',
  fontSize: 10,
};

export const chartAxis = { stroke: 'var(--homepage-divider)' };

export const chartMargin = { top: 10, right: 1, bottom: 0, left: 0 };

const relativeTimeUnits: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/**
 * Short relative time ("14 min. ago") for activity feeds and table cells.
 */
export function formatRelativeTime(
  value: string | number | Date,
  locale = 'en-US',
  now = Date.now(),
): string {
  const seconds = Math.round((new Date(value).getTime() - now) / 1000);
  const formatter = new Intl.RelativeTimeFormat(locale, {
    numeric: 'auto',
    style: 'short',
  });
  const abs = Math.abs(seconds);
  for (const [unit, size] of relativeTimeUnits) {
    if (abs >= size) {
      return formatter.format(Math.round(seconds / size), unit);
    }
  }
  return formatter.format(0, 'second');
}
