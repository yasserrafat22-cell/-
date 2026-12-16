import type { Goal, MacroSplit, Range } from '@/types';

/** Version of the calculation engine. Bump whenever a formula, constant or default changes. */
export const ENGINE_VERSION = '1.0.0';

/** Supported operating range for v1 (Mifflin 1990 sample: 19–78 y). Conservative app limit, not a medical limit. */
export const SUPPORTED_AGE: Range = { min: 19, max: 78 };

/** Plausibility limits used by input validation (application limits). */
export const INPUT_LIMITS = {
  weightKg: { min: 30, max: 300 },
  heightCm: { min: 120, max: 230 },
  bodyFatPercent: { min: 3, max: 70 },
  trainingDays: { min: 0, max: 7 },
  sessionMinutes: { min: 0, max: 300 },
  dailySteps: { min: 0, max: 60000 },
  sittingHours: { min: 0, max: 24 },
} as const;

/** Energy density (Atwater general factors), kcal per gram. */
export const KCAL_PER_GRAM = { protein: 4, fat: 9, carbohydrate: 4 } as const;

/** Acceptable Macronutrient Distribution Ranges for adults, % of energy (National Academies, DOI 10.17226/10490). */
export const AMDR = {
  protein: { min: 10, max: 35 },
  fat: { min: 20, max: 35 },
  carbohydrate: { min: 45, max: 65 },
} as const;

/** Application default split (an app setting inside the AMDR, not an official recommendation). */
export const DEFAULT_MACRO_SPLIT: MacroSplit = { proteinPct: 25, fatPct: 30, carbPct: 45 };

/** Goal multipliers applied to TDEE (app defaults, estimates — not fixed medical recommendations). */
export const goalFactors: Record<Goal, number> = {
  lose: 0.85,
  maintain: 1.0,
  gain: 1.1,
};

/** Protein reference values, g/kg body weight per day. */
export const PROTEIN_REFERENCE = {
  /** RDA for healthy adults (National Academies). */
  rdaGPerKg: 0.8,
  /** ISSN position stand 2017 for most exercising individuals. */
  athlete: { min: 1.4, max: 2.0 },
  /** PROT-AGE 2013 / ESPEN 2022 for healthy older adults (≥65 y). */
  olderAdult: { min: 1.0, max: 1.2 },
  olderAdultFromAge: 65,
} as const;

/** Carbohydrate RDA for adults (g/day) — a reference value, not a mandatory limit for every diet. */
export const CARB_RDA_G = 130;

/** WHO 2023: saturated fat < 10% of total energy intake. */
export const SATURATED_FAT_MAX_PCT = 10;

/** Fiber Adequate Intake basis: 14 g per 1000 kcal. */
export const FIBER_G_PER_1000_KCAL = 14;

/** Water Adequate Intakes (National Academies, DOI 10.17226/10925), litres/day. */
export const WATER_REFERENCE = {
  male: { totalWaterL: 3.7, beverageL: 3.0 },
  female: { totalWaterL: 2.7, beverageL: 2.2 },
} as const;

/** BMI band used for the reference weight range. */
export const REFERENCE_BMI: Range = { min: 18.5, max: 24.9 };

/** Engine version history, shown in the references screen. */
export const ENGINE_CHANGELOG = [{ version: '1.0.0', note: 'Initial release' }];
