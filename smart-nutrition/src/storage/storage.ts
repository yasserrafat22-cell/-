import AsyncStorage from '@react-native-async-storage/async-storage';
import { normalizeState, STORAGE_KEY, type AppState, type Language } from './schema';

/** Local-only persistence. Nothing is ever sent to a server. */
export async function loadState(fallbackLanguage: Language): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return normalizeState(raw ? JSON.parse(raw) : null, fallbackLanguage);
  } catch {
    return normalizeState(null, fallbackLanguage);
  }
}

export async function saveState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function clearState(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
