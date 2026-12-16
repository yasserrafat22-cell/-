/**
 * Age groups used for DISPLAY and EDUCATION only.
 * They are not additional metabolic multipliers: age enters the RMR solely through the
 * equation coefficient (Mifflin: −5 kcal per year).
 */
export interface AgeGroup {
  id: string;
  min: number;
  max: number;
}

export const AGE_GROUPS: AgeGroup[] = [
  { id: '19-29', min: 19, max: 29 },
  { id: '30-39', min: 30, max: 39 },
  { id: '40-49', min: 40, max: 49 },
  { id: '50-59', min: 50, max: 59 },
  { id: '60-64', min: 60, max: 64 },
  { id: '65-78', min: 65, max: 78 },
];
