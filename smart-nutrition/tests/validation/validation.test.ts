import { normalizeDigits, parseLocaleNumber, formatNumber, lbToKg, kgToLb } from '@/utils/numbers';
import { checkAge, checkNumber } from '@/validation/profileValidation';
import { validateMacroSplit } from '@/validation/engineValidation';

describe('number parsing', () => {
  test('Arabic-Indic digits', () => expect(parseLocaleNumber('٨٥')).toBe(85));
  test('Persian digits', () => expect(parseLocaleNumber('۱۷۵')).toBe(175));
  test('Arabic decimal separator', () => expect(parseLocaleNumber('٧٢٫٥')).toBe(72.5));
  test('comma decimal', () => expect(parseLocaleNumber('72,5')).toBe(72.5));
  test('dot decimal', () => expect(parseLocaleNumber(' 72.5 ')).toBe(72.5));
  test('empty', () => expect(parseLocaleNumber('')).toBeNull());
  test('garbage', () => {
    expect(parseLocaleNumber('abc')).toBeNull();
    expect(parseLocaleNumber('1.2.3')).toBeNull();
    expect(parseLocaleNumber('--5')).toBeNull();
  });
  test('negative', () => expect(parseLocaleNumber('-5')).toBe(-5));
  test('normalizeDigits', () => expect(normalizeDigits('عمر ٣٠')).toBe('عمر 30'));
});

describe('formatting', () => {
  test('western', () => expect(formatNumber(2788.0625, { decimals: 1 })).toBe('2,788.1'));
  test('arabic numerals', () => expect(formatNumber(2788.0625, { decimals: 1, numerals: 'arabic' })).toBe('٢٬٧٨٨٫١'));
  test('non-finite', () => expect(formatNumber(Number.NaN)).toBe('—'));
  test('unit round-trip', () => expect(lbToKg(kgToLb(85))).toBeCloseTo(85, 9));
});

describe('field checks', () => {
  const r = { min: 30, max: 300 };
  test('required', () => expect(checkNumber('', r).error).toBe('required'));
  test('optional empty ok', () => expect(checkNumber('', r, { required: false }).error).toBeNull());
  test('negative', () => expect(checkNumber('-80', r).error).toBe('mustBePositive'));
  test('zero', () => expect(checkNumber('0', r).error).toBe('mustBePositive'));
  test('out of range', () => expect(checkNumber('500', r).error).toBe('outOfRange'));
  test('arabic decimal valid', () => expect(checkNumber('٨٥٫٥', r).value).toBe(85.5));
  test('integer required', () => expect(checkNumber('4.5', { min: 0, max: 7 }, { integer: true }).error).toBe('notInteger'));
});

describe('age checks', () => {
  const today = new Date(2026, 11, 16);
  test.each([19, 50, 51, 64, 65, 78])('age %i ok', (a) => expect(checkAge('age', String(a), '', today).value).toBe(a));
  test.each(['18', '79', '5'])('age %s unsupported', (a) => expect(checkAge('age', a, '', today).error).toBe('ageUnsupported'));
  test('decimal age rejected', () => expect(checkAge('age', '30.5', '', today).error).toBe('notInteger'));
  test('birth date', () => expect(checkAge('birthDate', '', '1996-06-01', today).value).toBe(30));
  test('future birth date', () => expect(checkAge('birthDate', '', '2030-01-01', today).error).toBe('futureDate'));
  test('invalid date', () => expect(checkAge('birthDate', '', '1996-13-01', today).error).toBe('invalidDate'));
  test('too young by date', () => expect(checkAge('birthDate', '', '2010-01-01', today).error).toBe('ageUnsupported'));
});

describe('macro split', () => {
  test('default ok', () => expect(validateMacroSplit({ proteinPct: 25, fatPct: 30, carbPct: 45 })).toEqual([]));
  test('sum', () => expect(validateMacroSplit({ proteinPct: 25, fatPct: 30, carbPct: 40 })).toContain('sumNot100'));
  test('negative', () => expect(validateMacroSplit({ proteinPct: -5, fatPct: 60, carbPct: 45 })).toEqual(['invalid']));
});
