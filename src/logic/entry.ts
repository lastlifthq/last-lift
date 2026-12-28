import type { LoggedSet } from '../data/store';

export type Field = 'reps' | 'weight';
export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back';

/** What a field shows after a key is tapped. Taps that make no sense change nothing. */
export function applyKey(text: string, key: Key, field: Field): string {
  if (key === 'back') return text.slice(0, -1);
  if (key === '.') {
    if (field === 'reps' || text.includes('.')) return text;
    return text === '' ? '0.' : `${text}.`;
  }
  const next = text === '0' ? key : text + key;
  const allowed = field === 'reps' ? /^\d{1,3}$/ : /^\d{1,4}(\.\d{0,2})?$/;
  return allowed.test(next) ? next : text;
}

/** An empty field is null (not logged), which is different from 0. */
export function parseEntry(text: string): number | null {
  return text === '' ? null : Number(text);
}

export function entryText(value: number | null): string {
  return value === null ? '' : String(value);
}

export function describeSet({ reps, weight }: LoggedSet): string {
  if (reps === null) return `${weight} lb`;
  if (weight === null) return `${reps} reps`;
  return `${reps} × ${weight} lb`;
}

export function formatDay(time: number, now: number = Date.now()): string {
  const day = new Date(time);
  const today = new Date(now);
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const daysAgo = Math.round((midnight(today) - midnight(day)) / 86_400_000);
  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const text = `${DAYS[day.getDay()]}, ${MONTHS[day.getMonth()]} ${day.getDate()}`;
  return day.getFullYear() === today.getFullYear() ? text : `${text}, ${day.getFullYear()}`;
}
