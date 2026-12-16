/**
 * Locale-aware number helpers.
 * Accepts Western (0-9), Arabic-Indic (٠-٩) and Eastern Arabic/Persian (۰-۹) digits,
 * and '.', ',' or '٫' as the decimal separator.
 */
const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN = '۰۱۲۳۴۵۶۷۸۹';

export function normalizeDigits(input: string): string {
  let out = '';
  for (const ch of input) {
    const a = ARABIC_INDIC.indexOf(ch);
    const p = PERSIAN.indexOf(ch);
    if (a >= 0) out += String(a);
    else if (p >= 0) out += String(p);
    else out += ch;
  }
  return out;
}

/**
 * Parse user input into a number. Returns null for empty or invalid input.
 * Thousands separators are not accepted, to avoid ambiguity with ',' as a decimal mark.
 */
export function parseLocaleNumber(raw: string | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  let s = normalizeDigits(String(raw)).trim().replace(/[٫,]/g, '.').replace(/٬/g, '');
  s = s.replace(/\s+/g, '');
  if (s === '' || s === '.' || s === '-') return null;
  if (!/^-?\d*\.?\d*$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function toArabicDigits(s: string): string {
  return s.replace(/\d/g, (d) => ARABIC_INDIC[Number(d)]).replace(/\./g, '٫');
}

export type NumeralSystem = 'western' | 'arabic';

/** Round only for display. */
export function roundTo(n: number, decimals = 0): number {
  const f = 10 ** decimals;
  return Math.round((n + Number.EPSILON) * f) / f;
}

export function formatNumber(
  n: number,
  opts: { decimals?: number; numerals?: NumeralSystem; grouping?: boolean } = {},
): string {
  const { decimals = 0, numerals = 'western', grouping = true } = opts;
  if (!Number.isFinite(n)) return '—';
  const fixed = roundTo(n, decimals).toFixed(decimals);
  let [int, frac] = fixed.split('.');
  if (grouping) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  let out = frac ? `${int}.${frac}` : int;
  if (numerals === 'arabic') out = toArabicDigits(out).replace(/,/g, '٬');
  return out;
}

export const KG_PER_LB = 0.45359237;
export const CM_PER_IN = 2.54;
export const kgToLb = (kg: number) => kg / KG_PER_LB;
export const lbToKg = (lb: number) => lb * KG_PER_LB;
export const cmToIn = (cm: number) => cm / CM_PER_IN;
export const inToCm = (inch: number) => inch * CM_PER_IN;

/** Wrap text in a Unicode LEFT-TO-RIGHT ISOLATE (U+2066 … U+2069) so ranges keep their order inside RTL text. */
export function ltrIsolate(s: string): string {
  return `\u2066${s}\u2069`;
}
