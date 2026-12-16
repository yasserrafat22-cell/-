import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import { useI18n } from '@/hooks/AppStore';
import { fonts } from '@/theme/typography';
import { useTheme } from '@/theme/useTheme';

export interface LinePoint {
  x: number;
  y: number;
  label?: string;
}

/**
 * Simple line chart. X increases left→right in both languages (numeric axes are not mirrored).
 */
export function LineChart({
  points,
  height = 180,
  color,
  highlightX,
  yDecimals = 0,
  accessibilityLabel,
  xFormatter,
}: {
  points: LinePoint[];
  height?: number;
  color: string;
  highlightX?: number;
  yDecimals?: number;
  accessibilityLabel?: string;
  xFormatter?: (x: number) => string;
}) {
  const { palette } = useTheme();
  const { n } = useI18n();
  const [width, setWidth] = useState(300);
  const padL = 46;
  const padR = 14;
  const padT = 12;
  const padB = 28;
  const w = Math.max(10, width - padL - padR);
  const h = height - padT - padB;

  if (points.length === 0) return <View style={{ height }} />;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);
  if (minY === maxY) {
    minY -= 1;
    maxY += 1;
  }
  const padY = (maxY - minY) * 0.12;
  minY -= padY;
  maxY += padY;
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs) === minX ? minX + 1 : Math.max(...xs);
  const px = (x: number) => padL + ((x - minX) / (maxX - minX)) * w;
  const py = (y: number) => padT + (1 - (y - minY) / (maxY - minY)) * h;

  const sorted = [...points].sort((a, b) => a.x - b.x);
  const d = sorted.map((p, i) => `${i === 0 ? 'M' : 'L'} ${px(p.x)} ${py(p.y)}`).join(' ');
  const area = `${d} L ${px(sorted[sorted.length - 1].x)} ${padT + h} L ${px(sorted[0].x)} ${padT + h} Z`;
  const ticks = [0, 1, 2, 3].map((i) => minY + ((maxY - minY) * i) / 3);
  const fmtX = xFormatter ?? ((x: number) => n(x, 0, false));
  const labelEvery = Math.max(1, Math.ceil(sorted.length / 6));

  return (
    <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.35} />
            <Stop offset="1" stopColor={color} stopOpacity={0.02} />
          </LinearGradient>
        </Defs>
        {ticks.map((tv) => (
          <React.Fragment key={tv}>
            <Line x1={padL} x2={padL + w} y1={py(tv)} y2={py(tv)} stroke={palette.divider} strokeWidth={1} />
            <SvgText x={padL - 6} y={py(tv) + 4} fontSize={10} fill={palette.textMuted} textAnchor="end" fontFamily={fonts.regular}>
              {n(tv, yDecimals)}
            </SvgText>
          </React.Fragment>
        ))}
        <Path d={area} fill="url(#area)" />
        <Path d={d} stroke={color} strokeWidth={3} fill="none" strokeLinejoin="round" />
        {sorted.map((p, i) => {
          const hl = highlightX !== undefined && p.x === highlightX;
          return (
            <React.Fragment key={`${p.x}-${i}`}>
              <Circle cx={px(p.x)} cy={py(p.y)} r={hl ? 7 : 4} fill={hl ? palette.text : color} stroke={color} strokeWidth={hl ? 3 : 0} />
              {i % labelEvery === 0 || i === sorted.length - 1 ? (
                <SvgText x={px(p.x)} y={height - 8} fontSize={10} fill={palette.textSecondary} textAnchor="middle" fontFamily={fonts.regular}>
                  {p.label ?? fmtX(p.x)}
                </SvgText>
              ) : null}
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}
