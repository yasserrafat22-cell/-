import { createInitialState, type AppState } from '@/storage/schema';

export function seededState(overrides: Partial<AppState> = {}): AppState {
  const s = createInitialState('ar');
  return {
    ...s,
    onboardingDone: true,
    profile: {
      name: 'أحمد',
      sex: 'male',
      ageInputMode: 'age',
      ageYears: 30,
      weightKg: 85,
      heightCm: 175,
      goal: 'maintain',
      medicalConditions: [],
    },
    activity: {
      workType: 'desk',
      exerciseTypes: ['resistance'],
      trainingDaysPerWeek: 4,
      sessionMinutes: 45,
      intensity: 'moderate',
      resistanceTraining: true,
      selectedLevel: 'moderatelyActive',
      manuallySelected: false,
    },
    ...overrides,
  };
}
