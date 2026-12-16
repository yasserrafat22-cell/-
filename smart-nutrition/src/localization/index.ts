import { ar } from './ar';
import { en, type TranslationKey } from './en';
import type { Language } from '@/storage/schema';

export type { TranslationKey };

const tables: Record<Language, Record<TranslationKey, string>> = { ar, en };

export function translate(lang: Language, key: TranslationKey, params?: Record<string, string | number>): string {
  let s = tables[lang][key] ?? en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(String(v));
  }
  return s;
}

export const isRtlLanguage = (lang: Language) => lang === 'ar';
