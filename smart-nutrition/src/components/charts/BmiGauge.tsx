import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { bmiGradient } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';

const MIN = 15;
const MAX = 42;

/** Semicircular BMI gauge with a dynamic gradient and a marker at the (unrounded) value. */
export function BmiGauge({ value, width = 170, children, accessibilityLabel }: { value: number; width?: number; children?: React.ReactNode; accessibilityLabel?: string }) {
  const { palette } = useTheme();
  const stroke = 16;
  const r = (width - stroke) / 2;
  const cx = width / 2;
  const cy = r + stroke / 2;
  const height = cy + stroke;
  const t = Math.max(0, Math.min(1, (value - MIN) / (MAX - MIN)));
  const angle = Math.PI * (1 - t); // π (left) → 0 (right)
  const mx = cx + r * Math.cos(angle);
  const my = cy - r * Math.sin(angle);
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  return (
    <View style={{ width, height: height + 8 }} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="bmi" x1="0" y1="0" x2="1" y2="0">
            {bmiGradient.map((c, i) => (
              <Stop key={c} offset={String(i / (bmiGradient.length - 1))} stopColor={c} />
            ))}
          </LinearGradient>
        </Defs>
        <Path d={arc} stroke={palette.inputBg} strokeWidth={stroke + 4} fill="none" strokeLinecap="round" />
        <Path d={arc} stroke="url(#bmi)" strokeWidth={stroke} fill="none" strokeLinecap="round" />
        <Circle cx={mx} cy={my} r={stroke / 2 + 4} fill={palette.card} stroke={palette.text} strokeWidth={3} />
      </Svg>
      <View style={{ position: 'absolute', left: 0, right: 0, top: r * 0.38, alignItems: 'center' }}>{children}</View>
    </View>
  );
}
