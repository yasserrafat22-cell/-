/**
 * Shared domain types for Smart Nutrition.
 * All engine values are metric (kg, cm, kcal, g, L). Unit conversion happens in the UI layer only.
 */

export type Sex = 'male' | 'female';

export type ActivityLevel =
  | 'sedentary'
  | 'lightlyActive'
  | 'moderatelyActive'
  | 'veryActive'
  | 'extremelyActive';

export type Goal = 'lose' | 'maintain' | 'gain';

export type RmrEquation = 'mifflin' | 'harrisBenedict' | 'cunningham';

export type WorkType = 'desk' | 'standing' | 'walking' | 'heavy' | 'veryHeavy';

export type ExerciseIntensity = 'light' | 'moderate' | 'vigorous';

export type ExerciseType =
  | 'none'
  | 'walking'
  | 'running'
  | 'cycling'
  | 'swimming'
  | 'resistance'
  | 'weightlifting'
  | 'cardio'
  | 'football'
  | 'basketball'
  | 'hiit'
  | 'yoga'
  | 'other';

export type CommuteType = 'car' | 'publicTransport' | 'walkingCycling' | 'mixed';

export type MedicalCondition =
  | 'kidneyDisease'
  | 'heartDisease'
  | 'eatingDisorder'
  | 'malnutrition'
  | 'metabolicCondition'
  | 'fluidRestriction'
  | 'sarcopenia'
  | 'heartRateMedication'
  | 'pregnancy'
  | 'lactation';

export type AgeInputMode = 'age' | 'birthDate';

export interface UserProfile {
  name?: string;
  /** Sex used by the equations. */
  sex: Sex;
  ageInputMode: AgeInputMode;
  /** Age in completed years, used when ageInputMode === 'age'. */
  ageYears?: number;
  /** ISO date (YYYY-MM-DD), used when ageInputMode === 'birthDate'. */
  birthDate?: string;
  weightKg: number;
  heightCm: number;
  goal: Goal;
  targetWeightKg?: number;
  /** Measured body-fat percentage (never inferred from BMI). */
  bodyFatPercent?: number;
  medicalConditions: MedicalCondition[];
}

export interface ActivityProfile {
  workType: WorkType;
  exerciseTypes: ExerciseType[];
  trainingDaysPerWeek: number;
  sessionMinutes: number;
  intensity: ExerciseIntensity;
  resistanceTraining: boolean;
  dailySteps?: number;
  sittingHours?: number;
  commute?: CommuteType;
  walksAtWork?: boolean;
  /** Level actually used in the calculation (suggested or chosen by the user). */
  selectedLevel: ActivityLevel;
  /** True when the user overrode the suggested level. */
  manuallySelected: boolean;
}

export interface MacroSplit {
  proteinPct: number;
  fatPct: number;
  carbPct: number;
}

export interface EngineSettings {
  rmrEquation: RmrEquation;
  macroSplit: MacroSplit;
}

export interface EngineInput {
  sex: Sex;
  ageYears: number;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  bodyFatPercent?: number;
  medicalConditions: MedicalCondition[];
  /** Used only for reference checks (e.g. athlete protein range), never for extra calories. */
  exercisesRegularly: boolean;
  settings: EngineSettings;
}

export type WarningCode =
  | 'cunninghamUnavailable'
  | 'loseBlockedUnderweight'
  | 'loseBlockedCondition'
  | 'olderAdultLoseWeight'
  | 'proteinBelowRda'
  | 'proteinAboveAthleteRange'
  | 'proteinBelowAthleteRange'
  | 'proteinBelowOlderRange'
  | 'proteinObesityBasis'
  | 'proteinKidney'
  | 'carbsBelowRda'
  | 'fluidRestriction'
  | 'olderAdultHydration'
  | 'heartRateCaution'
  | 'heartCondition'
  | 'metabolicCondition'
  | 'eatingDisorder'
  | 'sarcopenia'
  | 'bmiLimitations'
  | 'targetBelowRmrInfo';

export interface EngineWarning {
  code: WarningCode;
  severity: 'info' | 'caution' | 'important';
}

export type BmiCategory =
  | 'underweight'
  | 'healthy'
  | 'overweight'
  | 'obesity1'
  | 'obesity2'
  | 'obesity3';

export interface Range {
  min: number;
  max: number;
}

export interface MacroResult {
  grams: number;
  kcal: number;
  pct: number;
}

export interface NutritionResult {
  engineVersion: string;
  input: EngineInput;
  ageGroupId: string;
  rmr: {
    mifflin: number;
    harrisBenedict: number;
    cunningham: number | null;
    selected: number;
    equationUsed: RmrEquation;
  };
  activity: { level: ActivityLevel; factor: number };
  tdee: number;
  goal: {
    requested: Goal;
    applied: Goal;
    factor: number;
    targetCalories: number;
    difference: number;
    differencePct: number;
  };
  macros: {
    protein: MacroResult & {
      gramsPerKg: number;
      /** False when a personalised protein figure must not be shown (e.g. kidney disease). */
      personalised: boolean;
      rdaGrams: number;
      athleteRangeGrams: Range;
      olderAdultRangeGrams: Range | null;
    };
    fat: MacroResult & { saturatedMaxKcal: number; saturatedMaxGrams: number };
    carbohydrates: MacroResult & { rdaGrams: number };
    /** Sum of macro calories; equals targetCalories within floating-point tolerance. */
    energyCheckKcal: number;
  };
  fiber: { byEnergyGrams: number; referenceGrams: number };
  hydration: { totalWaterL: number; beverageL: number; personalised: boolean };
  bmi: { value: number; category: BmiCategory };
  referenceWeight: Range;
  bodyComposition: BodyCompositionResult | null;
  heartRate: HeartRateResult;
  warnings: EngineWarning[];
}

export interface BodyCompositionResult {
  bodyFatPercent: number;
  fatMassKg: number;
  fatFreeMassKg: number;
  ffmi: number;
  fmi: number;
}

export interface HeartRateResult {
  max: number;
  moderate: Range;
  vigorous: Range;
}

export type EngineOutcome =
  | { ok: true; result: NutritionResult }
  | { ok: false; reason: 'unsupportedPopulation' | 'invalidInput'; errors: string[] };
