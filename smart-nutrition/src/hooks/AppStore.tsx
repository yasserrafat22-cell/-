import { getLocales } from 'expo-localization';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { computeNutritionPlan } from '@/calculations';
import { translate, isRtlLanguage, type TranslationKey } from '@/localization';
import { createInitialState, type AppState, type Language } from '@/storage/schema';
import { clearState, loadState, saveState } from '@/storage/storage';
import type { EngineOutcome } from '@/types';
import { formatNumber, ltrIsolate } from '@/utils/numbers';
import { buildEngineInput } from '@/utils/profile';

type Updater = (prev: AppState) => AppState;

interface AppStoreValue {
  ready: boolean;
  state: AppState;
  update: (fn: Updater) => void;
  replaceState: (next: AppState) => void;
  resetAll: () => Promise<void>;
  outcome: EngineOutcome | null;
  /** Bumps once per day so birth-date-based age refreshes automatically. */
  today: Date;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

function deviceLanguage(): Language {
  try {
    const code = getLocales()[0]?.languageCode;
    return code === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

export function AppStoreProvider({
  children,
  initialState,
}: {
  children: React.ReactNode;
  /** For tests: skip async loading. */
  initialState?: AppState;
}) {
  const [state, setState] = useState<AppState>(initialState ?? createInitialState(deviceLanguage()));
  const [ready, setReady] = useState(initialState !== undefined);
  const [today, setToday] = useState(() => new Date());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (initialState) return;
    let alive = true;
    loadState(deviceLanguage()).then((s) => {
      if (!alive) return;
      setState(s);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [initialState]);

  // Persist (debounced) after hydration.
  useEffect(() => {
    if (!ready || initialState) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveState(state).catch(() => undefined);
    }, 250);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state, ready, initialState]);

  // Refresh "today" hourly so age-from-birth-date stays current.
  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      if (now.toDateString() !== today.toDateString()) setToday(now);
    }, 60 * 60 * 1000);
    return () => clearInterval(id);
  }, [today]);

  const update = useCallback((fn: Updater) => setState((prev) => fn(prev)), []);
  const replaceState = useCallback((next: AppState) => setState(next), []);
  const resetAll = useCallback(async () => {
    await clearState();
    setState((prev) => createInitialState(prev.settings.language));
  }, []);

  // Every input change recomputes results automatically.
  const outcome = useMemo(() => {
    const input = buildEngineInput(state, today);
    return input ? computeNutritionPlan(input) : null;
  }, [state, today]);

  const value = useMemo(
    () => ({ ready, state, update, replaceState, resetAll, outcome, today }),
    [ready, state, update, replaceState, resetAll, outcome, today],
  );
  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}

/** Translation + direction + number formatting bound to current settings. */
export function useI18n() {
  const { state } = useAppStore();
  const { language, numerals } = state.settings;
  const isRTL = isRtlLanguage(language);
  return useMemo(
    () => ({
      language,
      isRTL,
      t: (key: TranslationKey, params?: Record<string, string | number>) => translate(language, key, params),
      n: (value: number, decimals = 0, grouping = true) => formatNumber(value, { decimals, numerals, grouping }),
      /** Numeric range "min–max" wrapped in a Unicode LTR isolate so Arabic text never reverses it. */
      rng: (min: number, max: number, decimals = 0) => ltrIsolate(`${formatNumber(min, { decimals, numerals })}–${formatNumber(max, { decimals, numerals })}`),
    }),
    [language, numerals, isRTL],
  );
}
