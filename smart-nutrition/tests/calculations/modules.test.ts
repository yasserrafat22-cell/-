import {
  ageEffect,
  ageFromBirthDate,
  buildAgeCurve,
  getAgeGroup,
  parseIsoDate,
  rmrDifferenceBetweenAges,
} from '@/calculations/ageAnalysis';
import { exercisesRegularly, suggestActivityLevel } from '@/calculations/activity';
import { calculateBMI, classifyBMI, referenceWeightRange } from '@/calculations/bmi';
import { calculateBodyComposition } from '@/calculations/bodyComposition';
import { nonRestingEnergy, tdeeForAllLevels } from '@/calculations/energy';
import { calculateFiberReference } from '@/calculations/fiber';
import { calculateHeartRate } from '@/calculations/heartRate';
import { calculateHarrisBenedictRMR, calculateRMR } from '@/calculations/metabolism';
import { evaluateProtein, olderAdultProteinRange } from '@/calculations/protein';
import { saturatedFatLimit } from '@/calculations/fat';
import { expectClose } from '../helpers';

describe('age analysis', () => {
  test('age effect is −5 × age', () => expect(ageEffect(30)).toBe(-150));
  test('−50 kcal per decade', () => expect(rmrDifferenceBetweenAges(30, 40)).toBe(-50));
  test.each([
    [19, '19-29'], [29, '19-29'], [30, '30-39'], [50, '50-59'], [51, '50-59'],
    [60, '60-64'], [64, '60-64'], [65, '65-78'], [78, '65-78'],
  ])('age %i → group %s', (age, id) => expect(getAgeGroup(age)?.id).toBe(id));
  test('outside groups', () => {
    expect(getAgeGroup(18)).toBeNull();
    expect(getAgeGroup(79)).toBeNull();
  });
  test('age curve uses fixed weight/height', () => {
    const curve = buildAgeCurve(85, 175, 'male');
    expect(curve[0]).toEqual({ age: 20, rmr: 1848.75 });
    expect(curve[5].rmr).toBe(1598.75);
  });
});

describe('birth date → completed years', () => {
  const today = new Date(2026, 11, 16); // 16 Dec 2026
  test('birthday already passed', () => expect(ageFromBirthDate(new Date(1996, 0, 1), today)).toBe(30));
  test('birthday today', () => expect(ageFromBirthDate(new Date(1996, 11, 16), today)).toBe(30));
  test('birthday tomorrow', () => expect(ageFromBirthDate(new Date(1996, 11, 17), today)).toBe(29));
  test('leap-day birth', () => expect(ageFromBirthDate(new Date(2000, 1, 29), new Date(2026, 1, 28))).toBe(25));
  test('future date → NaN', () => expect(ageFromBirthDate(new Date(2030, 0, 1), today)).toBeNaN());
  test('strict ISO parsing', () => {
    expect(parseIsoDate('1996-02-30')).toBeNull();
    expect(parseIsoDate('96-1-1')).toBeNull();
    expect(parseIsoDate('1997-02-29')).toBeNull();
    expect(parseIsoDate('1996-02-29')?.getDate()).toBe(29);
    expect(parseIsoDate('1996-03-01')?.getMonth()).toBe(2);
  });
});

describe('metabolism', () => {
  test('spec function signature', () => expect(calculateRMR(85, 175, 30, 'male')).toBe(1798.75));
  test('Harris–Benedict female', () =>
    expect(calculateHarrisBenedictRMR(60, 165, 40, 'female')).toBeCloseTo(447.593 + 9.247 * 60 + 3.098 * 165 - 4.33 * 40, 9));
});

describe('energy', () => {
  test('TDEE − RMR is non-resting energy, not exercise alone', () => {
    expectClose(nonRestingEnergy(1798.75, 2788.0625), 989.31);
  });
  test('all levels', () => {
    expect(tdeeForAllLevels(1798.75).map((x) => x.factor)).toEqual([1.2, 1.375, 1.55, 1.725, 1.9]);
  });
});

describe('BMI', () => {
  test('classification uses unrounded value', () => {
    expect(classifyBMI(24.999)).toBe('healthy'); // would round to 25.0
    expect(classifyBMI(18.4999)).toBe('underweight');
    expect(classifyBMI(29.996)).toBe('overweight');
    expect(classifyBMI(30)).toBe('obesity1');
    expect(classifyBMI(35)).toBe('obesity2');
    expect(classifyBMI(40)).toBe('obesity3');
  });
  test('reference range at 175 cm', () => {
    const r = referenceWeightRange(175);
    expectClose(r.min, 56.66);
    expectClose(r.max, 76.26);
  });
  test('100 kg / 175 cm', () => expectClose(calculateBMI(100, 175), 32.65));
});

describe('body composition', () => {
  const bc = calculateBodyComposition(100, 175, 28);
  test('FM / FFM', () => {
    expect(bc.fatMassKg).toBeCloseTo(28, 9);
    expect(bc.fatFreeMassKg).toBeCloseTo(72, 9);
  });
  test('FFMI / FMI', () => {
    expectClose(bc.ffmi, 23.51);
    expectClose(bc.fmi, 9.14);
  });
});

describe('heart rate (Tanaka)', () => {
  const hr = calculateHeartRate(30);
  test('max', () => expect(hr.max).toBeCloseTo(187, 9));
  test('zones', () => {
    expectClose(hr.moderate.min, 93.5);
    expectClose(hr.moderate.max, 130.9);
    expectClose(hr.vigorous.max, 158.95);
  });
});

describe('fiber reference', () => {
  test.each([
    [19, 'male', 38], [50, 'male', 38], [51, 'male', 30], [78, 'male', 30],
    [19, 'female', 25], [50, 'female', 25], [51, 'female', 21], [65, 'female', 21],
  ] as const)('age %i %s → %i g', (age, sex, g) => expect(calculateFiberReference(age, sex)).toBe(g));
});

describe('protein references', () => {
  test('older-adult range only from 65', () => {
    expect(olderAdultProteinRange(70, 64)).toBeNull();
    expect(olderAdultProteinRange(70, 65)).toEqual({ min: 70, max: 84 });
  });
  test('flags compare against one reference at a time', () => {
    expect(evaluateProtein({ grams: 50, weightKg: 70, age: 30, exercisesRegularly: false })).toEqual(['belowRda']);
    expect(evaluateProtein({ grams: 200, weightKg: 70, age: 30, exercisesRegularly: true })).toEqual(['aboveAthleteRange']);
  });
  test('saturated fat < 10% energy', () => expectClose(saturatedFatLimit(2000).grams, 22.22));
});

describe('activity suggestion (app heuristic)', () => {
  const base = {
    workType: 'desk' as const,
    exerciseTypes: ['resistance' as const],
    trainingDaysPerWeek: 4,
    sessionMinutes: 45,
    intensity: 'moderate' as const,
  };
  test('desk + 4×45 min moderate → moderately active', () => {
    const s = suggestActivityLevel(base);
    expect(s.level).toBe('moderatelyActive');
    expect(s.factor).toBe(1.55);
    expect(s.isHeuristic).toBe(true);
  });
  test('desk, no exercise → sedentary', () =>
    expect(suggestActivityLevel({ ...base, exerciseTypes: ['none'] }).level).toBe('sedentary'));
  test('training days alone do not decide: 7 days × 10 min light stays low', () =>
    expect(suggestActivityLevel({ ...base, trainingDaysPerWeek: 7, sessionMinutes: 10, intensity: 'light' }).level).toBe('sedentary'));
  test('heavy work + vigorous training → extremely active', () =>
    expect(suggestActivityLevel({ ...base, workType: 'veryHeavy', intensity: 'vigorous', sessionMinutes: 60 }).level).toBe('extremelyActive'));
  test('steps raise the suggestion', () =>
    expect(suggestActivityLevel({ ...base, exerciseTypes: ['none'], dailySteps: 12000 }).level).toBe('lightlyActive'));
  test('regular exercise definition', () => {
    expect(exercisesRegularly({ ...base, resistanceTraining: true })).toBe(true);
    expect(exercisesRegularly({ ...base, trainingDaysPerWeek: 2, resistanceTraining: false })).toBe(false);
  });
});
