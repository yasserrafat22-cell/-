import type { MaterialCommunityIcons } from '@expo/vector-icons';
import type React from 'react';
import type { TranslationKey } from '@/localization';
import type { AccentKey } from '@/theme/colors';

export type CalculatorId = 'rmr' | 'calories' | 'macros' | 'bmi' | 'refWeight' | 'bodyComp' | 'heart' | 'water';

export const CALCULATORS: { id: CalculatorId; title: TranslationKey; icon: React.ComponentProps<typeof MaterialCommunityIcons>['name']; accent: AccentKey }[] = [
  { id: 'rmr', title: 'calcRmr', icon: 'fire-circle', accent: 'metabolism' },
  { id: 'calories', title: 'calcCalories', icon: 'fire', accent: 'calories' },
  { id: 'macros', title: 'calcMacros', icon: 'chart-donut', accent: 'protein' },
  { id: 'bmi', title: 'calcBmi', icon: 'human-male-height', accent: 'fat' },
  { id: 'refWeight', title: 'calcRefWeight', icon: 'scale-balance', accent: 'carbs' },
  { id: 'bodyComp', title: 'calcBodyComp', icon: 'human', accent: 'fiber' },
  { id: 'heart', title: 'calcHeart', icon: 'heart-pulse', accent: 'heart' },
  { id: 'water', title: 'calcWater', icon: 'water', accent: 'water' },
];
