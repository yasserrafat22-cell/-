import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { AccentKey } from '@/theme/colors';
import { radius } from '@/theme/typography';
import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface ButtonProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  accent?: AccentKey;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'solid' | 'outline';
  style?: StyleProp<ViewStyle>;
  testID?: string;
  compact?: boolean;
}

export function PrimaryButton({ label, onPress, icon, accent = 'primary', disabled, loading, variant = 'solid', style, testID, compact }: ButtonProps) {
  const { dir, accent: getAccent, palette } = useTheme();
  const a = getAccent(accent);
  const content = (
    <View style={[styles.row, { flexDirection: dir.row }]}>
      {loading ? (
        <ActivityIndicator color={variant === 'solid' ? '#fff' : a.solid} />
      ) : icon ? (
        <MaterialCommunityIcons name={icon} size={compact ? 20 : 22} color={variant === 'solid' ? '#fff' : a.solid} />
      ) : null}
      <AppText weight="bold" size={compact ? 14 : 16} color={variant === 'solid' ? '#fff' : a.solid} align="center" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: disabled ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}
    >
      {variant === 'solid' ? (
        <LinearGradient
          colors={[a.from, a.to]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.btn, compact && styles.compact]}
        >
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.btn, compact && styles.compact, { borderWidth: 1.5, borderColor: a.solid, backgroundColor: palette.card }]}>{content}</View>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, onPress, label, color, size = 24, testID }: { icon: IconName; onPress: () => void; label: string; color?: string; size?: number; testID?: string }) {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      style={({ pressed }) => [styles.iconBtn, { backgroundColor: palette.inputBg, borderColor: palette.cardBorder, opacity: pressed ? 0.7 : 1 }]}
    >
      <MaterialCommunityIcons name={icon} size={size} color={color ?? palette.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { minHeight: 54, borderRadius: radius.md, paddingHorizontal: 18, justifyContent: 'center' },
  compact: { minHeight: 48, paddingHorizontal: 12 },
  row: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  iconBtn: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
