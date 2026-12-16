import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { fonts } from '@/theme/typography';
import { useTheme } from '@/theme/useTheme';

export type Weight = 'regular' | 'semibold' | 'bold' | 'extrabold';
export type Tone = 'primary' | 'secondary' | 'muted';

export interface AppTextProps extends TextProps {
  size?: number;
  weight?: Weight;
  tone?: Tone;
  color?: string;
  align?: 'start' | 'end' | 'center';
}

/** Text with Cairo font, theme colour and direction-aware alignment. Supports dynamic type (allowFontScaling). */
export function AppText({ size = 15, weight = 'regular', tone = 'primary', color, align = 'start', style, ...rest }: AppTextProps) {
  const { palette, dir } = useTheme();
  const toneColor = tone === 'primary' ? palette.text : tone === 'secondary' ? palette.textSecondary : palette.textMuted;
  const textAlign: TextStyle['textAlign'] = align === 'center' ? 'center' : align === 'end' ? dir.textAlignEnd : dir.textAlign;
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      {...rest}
      style={[
        {
          fontFamily: fonts[weight],
          fontSize: size,
          lineHeight: Math.round(size * 1.45),
          color: color ?? toneColor,
          textAlign,
          writingDirection: dir.writingDirection,
        },
        style,
      ]}
    />
  );
}
