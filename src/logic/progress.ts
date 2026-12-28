/** Averages for the Progress tab. */
export interface LoggedSetRow { startedAt: number; reps: number | null; weight: number | null }
export type Period = 'day' | 'week' | 'month' | 'year';
export type Measure = 'weight' | 'reps';

export interface PeriodAverage {
  start: number;
  average: number;
  best: number;
  sets: number;
}

/** The start of the day, week (from Sunday), month or year, on this phone's calendar. */
export function periodStart(time: number, period: Period): number {
  const d = new Date(time);
  const y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
  if (period === 'year') return new Date(y, 0, 1).getTime();
  if (period === 'month') return new Date(y, m, 1).getTime();
  if (period === 'week') return new Date(y, m, day - d.getDay()).getTime();
  return new Date(y, m, day).getTime();
}

/**
 * The average over every set in each period, oldest first. Sets without the
 * number being measured are left out, and periods with no sets don't appear.
 */
export function averages(rows: LoggedSetRow[], measure: Measure, period: Period): PeriodAverage[] {
  const groups = new Map<number, number[]>();
  for (const row of rows) {
    const value = row[measure];
    if (value === null) continue;
    const start = periodStart(row.startedAt, period);
    groups.set(start, [...(groups.get(start) ?? []), value]);
  }
  return [...groups].sort(([a], [b]) => a - b).map(([start, values]) => ({
    start,
    average: values.reduce((sum, v) => sum + v, 0) / values.length,
    best: Math.max(...values),
    sets: values.length,
  }));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function periodLabel(start: number, period: Period, short = false): string {
  const d = new Date(start);
  const month = MONTHS[d.getMonth()], day = `${month} ${d.getDate()}`;
  if (period === 'year') return String(d.getFullYear());
  if (period === 'month') return short ? `${month} ’${String(d.getFullYear()).slice(2)}` : `${month} ${d.getFullYear()}`;
  if (short) return day;
  return period === 'week' ? `Week of ${day}, ${d.getFullYear()}` : `${day}, ${d.getFullYear()}`;
}

/** One decimal place at most: 142.5, 140. */
export const tidyNumber = (n: number): string => String(Math.round(n * 10) / 10);
