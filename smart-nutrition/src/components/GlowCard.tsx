import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { AccentKey } from '@/theme/colors';
import { radius } from '@/theme/typography';
import { useTheme } from '@/theme/useTheme';

interface Props {
  accent?: AccentKey;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /** Fill the card with a tinted gradient (hero cards). */
  filled?: boolean;
  testID?: string;
}

/** Neon-bordered card: gradient border, soft glow shadow, rounded corners. */
export function GlowCard({ accent, children, style, contentStyle, filled, testID }: Props) {
  const { palette, isDark, accent: getAccent } = useTheme();
  const a = accent ? getAccent(accent) : null;
  const borderColors: [string, string] = a ? [a.from, a.to] : [palette.cardBorder, palette.cardBorder];
  const glow: ViewStyle = a
    ? Platform.select<ViewStyle>({
        ios: { shadowColor: a.glow, shadowOpacity: isDark ? 0.55 : 0.25, shadowRadius: 14, shadowOffset: { width: 0, height: 0 } },
        android: { elevation: isDark ? 0 : 3 },
        default: {},
      })!
    : Platform.select<ViewStyle>({
        ios: { shadowColor: '#000', shadowOpacity: isDark ? 0.35 : 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
        android: { elevation: 2 },
        default: {},
      })!;
  const fillColors: [string, string] =
    a && filled
      ? isDark
        ? [`${a.from}33`, `${a.to}1A`]
        : [`${a.from}22`, `${a.to}10`]
      : [palette.card, palette.card];
  return (
    <View style={[styles.outer, glow, style]} testID={testID}>
      <LinearGradient colors={borderColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.border}>
        <View style={[styles.inner, { backgroundColor: palette.card }]}>
          <LinearGradient colors={fillColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.fill, contentStyle]}>
            {children}
          </LinearGradient>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { borderRadius: radius.lg },
  border: { borderRadius: radius.lg, padding: 1.5 },
  inner: { borderRadius: radius.lg - 1.5, overflow: 'hidden' },
  fill: { padding: 14 },
});
