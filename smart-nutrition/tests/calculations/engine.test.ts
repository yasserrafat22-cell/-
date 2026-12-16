import { computeNutritionPlan } from '@/calculations';
import type { NutritionResult } from '@/types';
import { baseInput, expectClose } from '../helpers';

function run(overrides = {}): NutritionResult {
  const out = computeNutritionPlan(baseInput(overrides));
  if (!out.ok) throw new Error(`engine failed: ${out.errors.join(',')}`);
  return out.result;
}

describe('Test Case 1 — male, 30 y, 85 kg, 175 cm, moderate, maintain', () => {
  const r = run();
  test.each([
    ['RMR', r.rmr.selected, 1798.75],
    ['TDEE', r.tdee, 2788.06],
    ['Target', r.goal.targetCalories, 2788.06],
    ['Protein g', r.macros.protein.grams, 174.25],
    ['Fat g', r.macros.fat.grams, 92.94],
    ['Carbs g', r.macros.carbohydrates.grams, 313.66],
    ['Fiber by energy', r.fiber.byEnergyGrams, 39.03],
    ['Fiber reference', r.fiber.referenceGrams, 38],
    ['BMI', r.bmi.value, 27.76],
    ['Total water', r.hydration.totalWaterL, 3.7],
    ['Beverages', r.hydration.beverageL, 3.0],
    ['HRmax', r.heartRate.max, 187],
  ])('%s', (_label, actual, expected) => expectClose(actual, expected));

  test('activity factor 1.55 and exact RMR', () => {
    expect(r.activity.factor).toBe(1.55);
    expect(r.rmr.selected).toBe(1798.75);
    expect(r.tdee).toBeCloseTo(2788.0625, 10);
  });

  test('macro calories add up to total calories (full precision)', () => {
    expect(r.macros.energyCheckKcal).toBeCloseTo(r.goal.targetCalories, 9);
    expect(r.macros.protein.pct + r.macros.fat.pct + r.macros.carbohydrates.pct).toBeCloseTo(100, 9);
  });
});

describe('Test Case 2 — same input, female', () => {
  const r = run({ sex: 'female' });
  test.each([
    ['RMR', r.rmr.selected, 1632.75],
    ['TDEE', r.tdee, 2530.76],
    ['Protein g', r.macros.protein.grams, 158.17],
    ['Fat g', r.macros.fat.grams, 84.36],
    ['Carbs g', r.macros.carbohydrates.grams, 284.71],
    ['Fiber by energy', r.fiber.byEnergyGrams, 35.43],
    ['Fiber reference', r.fiber.referenceGrams, 25],
    ['Total water', r.hydration.totalWaterL, 2.7],
    ['Beverages', r.hydration.beverageL, 2.2],
  ])('%s', (_label, actual, expected) => expectClose(actual, expected));
});

describe('Test Case 3 — age effect (male, 85 kg, 175 cm, moderate)', () => {
  test.each([
    [20, 1848.75, 2865.56],
    [30, 1798.75, 2788.06],
    [40, 1748.75, 2710.56],
    [50, 1698.75, 2633.06],
    [60, 1648.75, 2555.56],
    [70, 1598.75, 2478.06],
  ])('age %i', (age, rmr, tdee) => {
    const r = run({ ageYears: age });
    expectClose(r.rmr.selected, rmr);
    expectClose(r.tdee, tdee);
  });
});

describe('Test Case 4 — activity effect', () => {
  test.each([
    ['sedentary', 2158.5],
    ['lightlyActive', 2473.28],
    ['moderatelyActive', 2788.06],
    ['veryActive', 3102.84],
    ['extremelyActive', 3417.63],
  ] as const)('%s', (level, tdee) => {
    const r = run({ activityLevel: level });
    expect(r.rmr.selected).toBe(1798.75);
    expectClose(r.tdee, tdee);
  });
});

describe('Test Case 5 — goal effect (TDEE 2788.0625)', () => {
  test.each([
    ['lose', 2369.85, -418.21],
    ['maintain', 2788.06, 0],
    ['gain', 3066.87, 278.81],
  ] as const)('%s', (goal, target, diff) => {
    const r = run({ goal });
    expectClose(r.goal.targetCalories, target);
    expectClose(r.goal.difference, diff);
  });

  test('lose = −15%, gain = +10%', () => {
    expect(run({ goal: 'lose' }).goal.differencePct).toBeCloseTo(-15, 9);
    expect(run({ goal: 'gain' }).goal.differencePct).toBeCloseTo(10, 9);
  });
});

describe('variable sensitivity', () => {
  test('weight +1 kg → Mifflin RMR +10', () => {
    expect(run({ weightKg: 86 }).rmr.selected - run().rmr.selected).toBeCloseTo(10, 9);
  });
  test('height +1 cm → Mifflin RMR +6.25', () => {
    expect(run({ heightCm: 176 }).rmr.selected - run().rmr.selected).toBeCloseTo(6.25, 9);
  });
  test('male − female = 166 kcal', () => {
    expect(run().rmr.selected - run({ sex: 'female' }).rmr.selected).toBe(166);
  });
});

describe('no double counting', () => {
  test('age enters only via the −5×A term (no extra age discount at 65+)', () => {
    const r64 = run({ ageYears: 64 });
    const r65 = run({ ageYears: 65 });
    expect(r64.rmr.selected - r65.rmr.selected).toBeCloseTo(5, 9);
    expect(r65.tdee).toBeCloseTo(r65.rmr.selected * 1.55, 9);
  });
  test('activity factor applied once; regular exercise adds no calories', () => {
    const a = run({ exercisesRegularly: false });
    const b = run({ exercisesRegularly: true });
    expect(b.tdee).toBe(a.tdee);
    expect(b.goal.targetCalories).toBe(a.goal.targetCalories);
  });
});

describe('custom macro split', () => {
  test('20/35/45 sums correctly', () => {
    const r = run({ settings: { rmrEquation: 'mifflin', macroSplit: { proteinPct: 20, fatPct: 35, carbPct: 45 } } });
    expect(r.macros.protein.grams).toBeCloseTo((2788.0625 * 0.2) / 4, 9);
    expect(r.macros.fat.grams).toBeCloseTo((2788.0625 * 0.35) / 9, 9);
    expect(r.macros.carbohydrates.pct).toBeCloseTo(45, 9);
    expect(r.macros.energyCheckKcal).toBeCloseTo(r.goal.targetCalories, 9);
  });
  test('split not summing to 100 is rejected', () => {
    const out = computeNutritionPlan(
      baseInput({ settings: { rmrEquation: 'mifflin', macroSplit: { proteinPct: 25, fatPct: 30, carbPct: 50 } } }),
    );
    expect(out.ok).toBe(false);
    if (!out.ok) expect(out.errors).toContain('macro:sumNot100');
  });
  test('split outside AMDR is rejected', () => {
    const out = computeNutritionPlan(
      baseInput({ settings: { rmrEquation: 'mifflin', macroSplit: { proteinPct: 40, fatPct: 15, carbPct: 45 } } }),
    );
    expect(out.ok).toBe(false);
  });
});

describe('RMR equation selection', () => {
  test('Harris–Benedict selectable, not averaged', () => {
    const r = run({ settings: { rmrEquation: 'harrisBenedict', macroSplit: { proteinPct: 25, fatPct: 30, carbPct: 45 } } });
    expect(r.rmr.selected).toBeCloseTo(88.362 + 13.397 * 85 + 4.799 * 175 - 5.677 * 30, 9);
    expect(r.rmr.mifflin).toBe(1798.75);
  });
  test('Cunningham without body fat falls back to Mifflin with a warning', () => {
    const r = run({ settings: { rmrEquation: 'cunningham', macroSplit: { proteinPct: 25, fatPct: 30, carbPct: 45 } } });
    expect(r.rmr.cunningham).toBeNull();
    expect(r.rmr.equationUsed).toBe('mifflin');
    expect(r.warnings.map((w) => w.code)).toContain('cunninghamUnavailable');
  });
  test('Cunningham with measured body fat', () => {
    const r = run({
      bodyFatPercent: 20,
      settings: { rmrEquation: 'cunningham', macroSplit: { proteinPct: 25, fatPct: 30, carbPct: 45 } },
    });
    expect(r.rmr.selected).toBeCloseTo(500 + 22 * 68, 9);
    expect(r.bodyComposition?.fatFreeMassKg).toBeCloseTo(68, 9);
  });
});

describe('safety rules', () => {
  test('pregnancy/lactation is not calculated with adult equations', () => {
    expect(computeNutritionPlan(baseInput({ medicalConditions: ['pregnancy'] })).ok).toBe(false);
    expect(computeNutritionPlan(baseInput({ medicalConditions: ['lactation'] })).ok).toBe(false);
  });
  test('weight loss blocked when underweight', () => {
    const r = run({ weightKg: 50, goal: 'lose' });
    expect(r.goal.applied).toBe('maintain');
    expect(r.warnings.map((w) => w.code)).toContain('loseBlockedUnderweight');
  });
  test('weight loss blocked with eating disorder', () => {
    const r = run({ goal: 'lose', medicalConditions: ['eatingDisorder'] });
    expect(r.goal.applied).toBe('maintain');
  });
  test('kidney disease: protein not personalised', () => {
    const r = run({ medicalConditions: ['kidneyDisease'] });
    expect(r.macros.protein.personalised).toBe(false);
    expect(r.warnings.map((w) => w.code)).toContain('proteinKidney');
  });
  test('fluid restriction: no automatic hydration target', () => {
    expect(run({ medicalConditions: ['fluidRestriction'] }).hydration.personalised).toBe(false);
  });
  test('older adult losing weight gets a caution', () => {
    const r = run({ ageYears: 70, goal: 'lose' });
    expect(r.warnings.map((w) => w.code)).toContain('olderAdultLoseWeight');
  });
});

describe('input rejection', () => {
  test.each([
    ['age 18', { ageYears: 18 }],
    ['age 79', { ageYears: 79 }],
    ['negative weight', { weightKg: -80 }],
    ['zero weight', { weightKg: 0 }],
    ['zero height', { heightCm: 0 }],
    ['NaN weight', { weightKg: Number.NaN }],
    ['absurd height', { heightCm: 400 }],
    ['body fat 90%', { bodyFatPercent: 90 }],
  ])('%s', (_l, o) => {
    expect(computeNutritionPlan(baseInput(o)).ok).toBe(false);
  });
  test.each([19, 50, 51, 64, 65, 78])('boundary age %i accepted', (age) => {
    expect(computeNutritionPlan(baseInput({ ageYears: age })).ok).toBe(true);
  });
});
