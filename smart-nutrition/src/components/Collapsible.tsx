import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';
import { GlowCard } from './GlowCard';

export function Collapsible({ title, openTitle, children, testID, icon = 'function-variant' }: { title: string; openTitle?: string; children: React.ReactNode; testID?: string; icon?: React.ComponentProps<typeof MaterialCommunityIcons>['name'] }) {
  const [open, setOpen] = useState(false);
  const { palette, dir } = useTheme();
  return (
    <GlowCard testID={testID}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={open && openTitle ? openTitle : title}
        style={{ flexDirection: dir.row, alignItems: 'center', gap: 10, minHeight: 44 }}
      >
        <MaterialCommunityIcons name={icon} size={22} color={palette.textSecondary} />
        <AppText weight="bold" size={15} style={{ flex: 1 }}>
          {open && openTitle ? openTitle : title}
        </AppText>
        <MaterialCommunityIcons name={open ? 'chevron-up' : 'chevron-down'} size={26} color={palette.textSecondary} />
      </Pressable>
      {open ? (
        <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(150)} style={{ marginTop: 10, gap: 10 }}>
          {children}
        </Animated.View>
      ) : null}
    </GlowCard>
  );
}

/** Monospace-ish formula block. Formulas are always LTR. */
export function Formula({ title, formula, note }: { title: string; formula: string; note?: string }) {
  const { palette } = useTheme();
  return (
    <View style={{ gap: 4, padding: 10, borderRadius: 12, backgroundColor: palette.inputBg, borderWidth: 1, borderColor: palette.cardBorder }}>
      <AppText weight="bold" size={14}>
        {title}
      </AppText>
      <AppText size={13} tone="secondary" style={{ writingDirection: 'ltr', textAlign: 'left' }} selectable>
        {formula}
      </AppText>
      {note ? (
        <AppText size={12} tone="muted">
          {note}
        </AppText>
      ) : null}
    </View>
  );
}
