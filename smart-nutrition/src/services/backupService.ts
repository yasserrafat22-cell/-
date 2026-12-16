import { File, Paths } from 'expo-file-system';
import { createBackup, parseBackup, type AppState, type HistoryRecord } from '@/storage/schema';
import { toDateKey } from '@/utils/dates';
import { shareFile } from './sharingService';

/** Write a JSON backup to the cache directory and open the share sheet so the user decides where it goes. */
export async function exportBackup(state: AppState): Promise<void> {
  const file = new File(Paths.cache, `smart-nutrition-backup-${toDateKey(new Date())}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(JSON.stringify(createBackup(state), null, 2));
  await shareFile(file.uri, 'application/json');
}

/** Let the user pick a backup file and validate it. Returns null when cancelled or invalid. */
export async function pickBackup(): Promise<{ state: AppState } | { error: 'invalid' } | null> {
  const res = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', '*/*'] });
  if (res.canceled) return null;
  const text = await res.result.text();
  const state = parseBackup(text);
  return state ? { state } : { error: 'invalid' };
}

export function historyToCsv(history: HistoryRecord[]): string {
  const cols: (keyof HistoryRecord)[] = [
    'createdAt', 'ageYears', 'sex', 'weightKg', 'heightCm', 'activityLevel', 'activityFactor', 'goal', 'appliedGoal',
    'rmrEquation', 'rmr', 'tdee', 'targetCalories', 'proteinG', 'fatG', 'carbsG', 'fiberG', 'totalWaterL', 'beverageL', 'bmi', 'engineVersion',
  ];
  const fmt = (v: unknown) => (typeof v === 'number' ? String(Math.round(v * 100) / 100) : `"${String(v).replace(/"/g, '""')}"`);
  return [cols.join(','), ...history.map((h) => cols.map((c) => fmt(h[c])).join(','))].join('\n');
}

export async function exportHistoryCsv(history: HistoryRecord[]): Promise<void> {
  const file = new File(Paths.cache, `smart-nutrition-history-${toDateKey(new Date())}.csv`);
  if (file.exists) file.delete();
  file.create();
  await file.write('\uFEFF' + historyToCsv(history)); // BOM so Excel reads Arabic correctly
  await shareFile(file.uri, 'text/csv');
}
