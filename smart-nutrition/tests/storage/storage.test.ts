import AsyncStorage from '@react-native-async-storage/async-storage';
import { createBackup, normalizeState, parseBackup, STORAGE_KEY } from '@/storage/schema';
import { clearState, loadState, saveState } from '@/storage/storage';
import { buildEngineInput, resolveAge, toHistoryRecord } from '@/utils/profile';
import { computeNutritionPlan } from '@/calculations';
import { historyToCsv } from '@/services/backupService';
import { seededState } from '../fixtures';

describe('local persistence', () => {
  beforeEach(() => AsyncStorage.clear());

  test('save → load round-trip', async () => {
    const s = seededState();
    await saveState(s);
    const loaded = await loadState('en');
    expect(loaded.profile).toEqual(s.profile);
    expect(loaded.activity).toEqual(s.activity);
    expect(loaded.settings.language).toBe('ar');
  });

  test('missing storage → defaults with device language', async () => {
    const s = await loadState('en');
    expect(s.profile).toBeNull();
    expect(s.settings.language).toBe('en');
    expect(s.settings.theme).toBe('dark');
  });

  test('corrupted JSON does not crash', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{not json');
    const s = await loadState('ar');
    expect(s.profile).toBeNull();
  });

  test('clear removes data', async () => {
    await saveState(seededState());
    await clearState();
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe('normalizeState', () => {
  test('invalid profile is dropped, missing settings are filled', () => {
    const s = normalizeState({ profile: { sex: 'x' }, settings: { theme: 'light', macroSplit: { proteinPct: 20 } } });
    expect(s.profile).toBeNull();
    expect(s.settings.theme).toBe('light');
    expect(s.settings.macroSplit).toEqual({ proteinPct: 20, fatPct: 30, carbPct: 45 });
  });
  test('bad log entries are filtered', () => {
    const s = normalizeState({ weightLog: [{ id: '1', date: '2026-01-01', weightKg: 80 }, { id: '2' }], waterLog: [null, { id: 'w', day: '2026-01-01', ml: 250, at: '' }] });
    expect(s.weightLog).toHaveLength(1);
    expect(s.waterLog).toHaveLength(1);
  });
});

describe('backup', () => {
  test('export → import restores the same data', () => {
    const s = seededState({ weightLog: [{ id: 'a', date: '2026-12-01', weightKg: 86 }] });
    const text = JSON.stringify(createBackup(s, new Date('2026-12-16T10:00:00Z')));
    const restored = parseBackup(text);
    expect(restored?.profile).toEqual(s.profile);
    expect(restored?.weightLog).toEqual(s.weightLog);
  });
  test.each([
    ['not json', 'hello'],
    ['other app', JSON.stringify({ app: 'other', schemaVersion: 1, data: {} })],
    ['future schema', JSON.stringify({ app: 'smart-nutrition', schemaVersion: 99, data: {} })],
  ])('rejects %s', (_l, text) => expect(parseBackup(text)).toBeNull());
});

describe('profile → engine input', () => {
  test('birth date age updates automatically with the date', () => {
    const p = { ...seededState().profile!, ageInputMode: 'birthDate' as const, ageYears: undefined, birthDate: '1996-12-20' };
    expect(resolveAge(p, new Date(2026, 11, 16))).toBe(29);
    expect(resolveAge(p, new Date(2026, 11, 20))).toBe(30);
  });
  test('engine input mirrors profile and activity', () => {
    const input = buildEngineInput(seededState(), new Date(2026, 11, 16))!;
    expect(input.activityLevel).toBe('moderatelyActive');
    expect(input.exercisesRegularly).toBe(true);
    const out = computeNutritionPlan(input);
    expect(out.ok && out.result.tdee).toBeCloseTo(2788.0625, 9);
  });
  test('history record stores engine version and full-precision values; CSV export', () => {
    const out = computeNutritionPlan(buildEngineInput(seededState())!);
    if (!out.ok) throw new Error('engine');
    const rec = toHistoryRecord(out.result, new Date('2026-12-16T10:00:00Z'));
    expect(rec.engineVersion).toBe('1.0.0');
    expect(rec.rmr).toBe(1798.75);
    expect(rec.ageYears).toBe(30);
    const csv = historyToCsv([rec]);
    expect(csv.split('\n')[0]).toContain('targetCalories');
    expect(csv).toContain('2788.06');
  });
});
