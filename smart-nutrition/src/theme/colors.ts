export interface Palette {
  mode: 'dark' | 'light';
  background: string;
  backgroundAlt: string;
  card: string;
  cardBorder: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  inputBg: string;
  divider: string;
  tabBar: string;
  danger: string;
  success: string;
  warning: string;
}

export const darkPalette: Palette = {
  mode: 'dark',
  background: '#071426',
  backgroundAlt: '#0A1B33',
  card: '#10243D',
  cardBorder: '#1E3A5F',
  text: '#FFFFFF',
  textSecondary: '#A5B4CC',
  textMuted: '#7C8CA8',
  inputBg: '#0C1E35',
  divider: '#21395A',
  tabBar: '#0B1C33',
  danger: '#FF5A6E',
  success: '#39FF88',
  warning: '#FFC83D',
};

export const lightPalette: Palette = {
  mode: 'light',
  background: '#EEF3FA',
  backgroundAlt: '#E3EBF6',
  card: '#FFFFFF',
  cardBorder: '#D3DEEC',
  text: '#0B1A2E',
  textSecondary: '#44566F',
  textMuted: '#5E6F87',
  inputBg: '#F4F7FB',
  divider: '#DCE5F0',
  tabBar: '#FFFFFF',
  danger: '#D62F45',
  success: '#12924A',
  warning: '#B07A00',
};

/** Semantic accent colours (same hue in both modes; light mode uses the deeper stop for contrast). */
export const accents = {
  calories: { from: '#FF3D5A', to: '#FF8A00', glow: '#FF5A3C', deep: '#D9361B' },
  protein: { from: '#39FF88', to: '#13B35C', glow: '#39FF88', deep: '#0F8A45' },
  fat: { from: '#FFD43B', to: '#FF9F0A', glow: '#FFC83D', deep: '#9A6A00' },
  carbs: { from: '#2F9BFF', to: '#1D5BFF', glow: '#2F9BFF', deep: '#1650C8' },
  fiber: { from: '#B46BFF', to: '#7B2FF7', glow: '#A25CFF', deep: '#6A2BD1' },
  water: { from: '#22E6FF', to: '#0A9BD6', glow: '#22D3FF', deep: '#0779A8' },
  activity: { from: '#FFA23A', to: '#FF6A00', glow: '#FF8A1F', deep: '#C25100' },
  heart: { from: '#FF4D6D', to: '#C9184A', glow: '#FF4D6D', deep: '#B0123F' },
  metabolism: { from: '#C86BFF', to: '#FF4DB8', glow: '#D65CFF', deep: '#9A2BB8' },
  primary: { from: '#2F9BFF', to: '#22E6FF', glow: '#2FB8FF', deep: '#1561C2' },
} as const;

export type AccentKey = keyof typeof accents;

/** BMI dynamic gradient stops (underweight → obesity III). */
export const bmiGradient = ['#2F9BFF', '#39FF88', '#FFD43B', '#FF8A00', '#FF3D5A', '#C9184A'];
