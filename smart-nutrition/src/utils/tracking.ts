import type { WaterEntry, WeightEntry } from '@/storage/schema';
import { addDays, toDateKey } from './dates';

export function sortWeights(log: WeightEntry[]): WeightEntry[] {
  return [...log].sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date)));
}

export interface WeightStats {
  start: number | null;
  current: number | null;
  change: number | null;
  latestDate: string | null;
}

export function weightStats(log: WeightEntry[]): WeightStats {
  const s = sortWeights(log);
  if (s.length === 0) return { start: null, current: null, change: null, latestDate: null };
  const start = s[0].weightKg;
  const last = s[s.length - 1];
  return { start, current: last.weightKg, change: last.weightKg - start, latestDate: last.date };
}

export type WeightRange = 'week' | 'month' | 'all';

export function filterWeights(log: WeightEntry[], range: WeightRange, today: Date = new Date()): WeightEntry[] {
  const s = sortWeights(log);
  if (range === 'all') return s;
  const from = toDateKey(addDays(today, range === 'week' ? -6 : -29));
  return s.filter((e) => e.date >= from);
}

/** Days since epoch for a YYYY-MM-DD key (local), for chart X values. */
export function dayNumber(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}

/** True when the entry is the newest one, so the profile weight should follow it. */
export function isLatestEntry(log: WeightEntry[], entry: WeightEntry): boolean {
  return log.every((e) => e.id === entry.id || e.date <= entry.date);
}

export function waterTotalForDay(log: WaterEntry[], day: string): number {
  return log.filter((e) => e.day === day).reduce((s, e) => s + e.ml, 0);
}

export function waterHistory(log: WaterEntry[], days: number, today: Date = new Date()): { day: string; ml: number }[] {
  return Array.from({ length: days }, (_, i) => {
    const day = toDateKey(addDays(today, -(i + 1)));
    return { day, ml: waterTotalForDay(log, day) };
  });
}
