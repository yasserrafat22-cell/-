import { filterWeights, isLatestEntry, waterHistory, waterTotalForDay, weightStats } from '@/utils/tracking';
import { reminderHours } from '@/services/notificationService';
import type { WaterEntry, WeightEntry } from '@/storage/schema';

const w = (id: string, date: string, weightKg: number): WeightEntry => ({ id, date, weightKg });

describe('weight tracking', () => {
  const log = [w('b', '2026-12-10', 84), w('a', '2026-11-01', 88), w('c', '2026-12-15', 83.5)];
  test('stats use chronological order', () => {
    const s = weightStats(log);
    expect(s.start).toBe(88);
    expect(s.current).toBe(83.5);
    expect(s.change).toBeCloseTo(-4.5, 9);
  });
  test('empty', () => expect(weightStats([]).current).toBeNull());
  test('range filters', () => {
    const today = new Date(2026, 11, 16);
    expect(filterWeights(log, 'week', today).map((e) => e.id)).toEqual(['b', 'c']);
    expect(filterWeights(log, 'month', today).map((e) => e.id)).toEqual(['b', 'c']);
    expect(filterWeights(log, 'all', today)).toHaveLength(3);
  });
  test('latest entry detection', () => {
    expect(isLatestEntry(log, w('d', '2026-12-16', 83))).toBe(true);
    expect(isLatestEntry(log, w('d', '2026-12-01', 83))).toBe(false);
  });
});

describe('water tracking', () => {
  const log: WaterEntry[] = [
    { id: '1', at: '', day: '2026-12-16', ml: 250 },
    { id: '2', at: '', day: '2026-12-16', ml: 500 },
    { id: '3', at: '', day: '2026-12-15', ml: 150 },
  ];
  test('daily total keeps previous days separate', () => {
    expect(waterTotalForDay(log, '2026-12-16')).toBe(750);
    expect(waterTotalForDay(log, '2026-12-17')).toBe(0);
  });
  test('history of previous days', () => {
    const h = waterHistory(log, 2, new Date(2026, 11, 16));
    expect(h).toEqual([
      { day: '2026-12-15', ml: 150 },
      { day: '2026-12-14', ml: 0 },
    ]);
  });
  test('reminder hours', () => {
    expect(reminderHours({ fromHour: 9, toHour: 21, intervalHours: 3 })).toEqual([9, 12, 15, 18, 21]);
    expect(reminderHours({ fromHour: 22, toHour: 8, intervalHours: 2 })).toEqual([]);
  });
});
