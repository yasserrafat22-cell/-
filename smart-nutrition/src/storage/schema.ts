import { DEFAULT_MACRO_SPLIT } from '@/constants/nutritionStandards';
import type {
  ActivityLevel,
  ActivityProfile,
  Goal,
  MacroSplit,
  RmrEquation,
  Sex,
  UserProfile,
} from '@/types';
import type { NumeralSystem } from '@/utils/numbers';

export const STATE_SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'smart-nutrition:state:v1';
export const BACKUP_APP_ID = 'smart-nutrition';

export type Language = 'ar' | 'en';
export type ThemeMode = 'dark' | 'light';

export interface ReminderSettings {
  enabled: boolean;
  intervalHours: number;
  fromHour: number;
  toHour: number;
}

export interface AppSettings {
  language: Language;
  theme: ThemeMode;
  numerals: NumeralSystem;
  weightUnit: 'kg' | 'lb';
  heightUnit: 'cm' | 'in';
  advancedMode: boolean;
  rmrEquation: RmrEquation;
  macroSplit: MacroSplit;
  reminders: ReminderSettings;
}

export interface HistoryRecord {
  id: string;
  createdAt: string;
  ageYears: number;
  sex: Sex;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  activityFactor: number;
  goal: Goal;
  appliedGoal: Goal;
  rmrEquation: RmrEquation;
  rmr: number;
  tdee: number;
  targetCalories: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  fiberG: number;
  totalWaterL: number;
  beverageL: number;
  bmi: number;
  engineVersion: string;
}

export interface WeightEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  weightKg: number;
}

export interface WaterEntry {
  id: string;
  /** ISO timestamp */
  at: string;
  /** YYYY-MM-DD (local) — the day this entry belongs to */
  day: string;
  ml: number;
}

export interface AppState {
  schemaVersion: number;
  onboardingDone: boolean;
  profile: UserProfile | null;
  activity: ActivityProfile | null;
  settings: AppSettings;
  history: HistoryRecord[];
  weightLog: WeightEntry[];
  waterLog: WaterEntry[];
}

export const defaultSettings = (language: Language = 'ar'): AppSettings => ({
  language,
  theme: 'dark',
  numerals: 'western',
  weightUnit: 'kg',
  heightUnit: 'cm',
  advancedMode: false,
  rmrEquation: 'mifflin',
  macroSplit: { ...DEFAULT_MACRO_SPLIT },
  reminders: { enabled: false, intervalHours: 2, fromHour: 9, toHour: 21 },
});

export const createInitialState = (language: Language = 'ar'): AppState => ({
  schemaVersion: STATE_SCHEMA_VERSION,
  onboardingDone: false,
  profile: null,
  activity: null,
  settings: defaultSettings(language),
  history: [],
  weightLog: [],
  waterLog: [],
});

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function sanitizeProfile(v: unknown): UserProfile | null {
  if (!isObj(v)) return null;
  if (v.sex !== 'male' && v.sex !== 'female') return null;
  if (!isNum(v.weightKg) || !isNum(v.heightCm)) return null;
  if (v.goal !== 'lose' && v.goal !== 'maintain' && v.goal !== 'gain') return null;
  return {
    ...(v as unknown as UserProfile),
    medicalConditions: Array.isArray(v.medicalConditions) ? (v.medicalConditions as UserProfile['medicalConditions']) : [],
  };
}

function sanitizeActivity(v: unknown): ActivityProfile | null {
  if (!isObj(v)) return null;
  if (typeof v.workType !== 'string' || typeof v.selectedLevel !== 'string') return null;
  return { ...(v as unknown as ActivityProfile), exerciseTypes: Array.isArray(v.exerciseTypes) ? (v.exerciseTypes as ActivityProfile['exerciseTypes']) : [] };
}

/** Merge unknown persisted JSON with defaults; tolerant of missing/extra fields. */
export function normalizeState(raw: unknown, fallbackLanguage: Language = 'ar'): AppState {
  const base = createInitialState(fallbackLanguage);
  if (!isObj(raw)) return base;
  const s = isObj(raw.settings) ? raw.settings : {};
  const settings: AppSettings = {
    ...base.settings,
    ...(s as Partial<AppSettings>),
    macroSplit: { ...base.settings.macroSplit, ...(isObj(s.macroSplit) ? (s.macroSplit as Partial<MacroSplit>) : {}) },
    reminders: { ...base.settings.reminders, ...(isObj(s.reminders) ? (s.reminders as Partial<ReminderSettings>) : {}) },
  };
  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    onboardingDone: raw.onboardingDone === true,
    profile: sanitizeProfile(raw.profile),
    activity: sanitizeActivity(raw.activity),
    settings,
    history: Array.isArray(raw.history) ? (raw.history.filter(isObj) as unknown as HistoryRecord[]) : [],
    weightLog: Array.isArray(raw.weightLog)
      ? (raw.weightLog.filter((e) => isObj(e) && isNum(e.weightKg) && typeof e.date === 'string') as unknown as WeightEntry[])
      : [],
    waterLog: Array.isArray(raw.waterLog)
      ? (raw.waterLog.filter((e) => isObj(e) && isNum(e.ml) && typeof e.day === 'string') as unknown as WaterEntry[])
      : [],
  };
}

export interface BackupFile {
  app: typeof BACKUP_APP_ID;
  schemaVersion: number;
  exportedAt: string;
  data: AppState;
}

export function createBackup(state: AppState, now: Date = new Date()): BackupFile {
  return { app: BACKUP_APP_ID, schemaVersion: STATE_SCHEMA_VERSION, exportedAt: now.toISOString(), data: state };
}

/** Parse and validate a backup file. Returns null when the content is not a valid backup. */
export function parseBackup(text: string): AppState | null {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObj(json) || json.app !== BACKUP_APP_ID || !isNum(json.schemaVersion) || !isObj(json.data)) return null;
  if (json.schemaVersion > STATE_SCHEMA_VERSION) return null;
  return normalizeState(json.data);
}
