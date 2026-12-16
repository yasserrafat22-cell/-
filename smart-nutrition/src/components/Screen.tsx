import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useI18n } from '@/hooks/AppStore';
import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';

interface Props {
  title?: string;
  subtitle?: string;
  back?: boolean;
  children: React.ReactNode;
  scroll?: boolean;
  footer?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  right?: React.ReactNode;
  /** Tabs render their own bottom bar; avoid double bottom safe-area padding. */
  inTabs?: boolean;
}

export function Screen({ title, subtitle, back, children, scroll = true, footer, contentStyle, right, inTabs }: Props) {
  const { palette, isDark, dir } = useTheme();
  const { t } = useI18n();
  const body = <View style={[styles.content, contentStyle]}>{children}</View>;
  return (
    <LinearGradient colors={[palette.background, palette.backgroundAlt, palette.background]} style={styles.flex}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <SafeAreaView style={styles.flex} edges={inTabs ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom']}>
        {title || back ? (
          <View style={[styles.header, { flexDirection: dir.row }]}>
            {back ? (
              <Pressable
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
                accessibilityRole="button"
                accessibilityLabel={t('back')}
                hitSlop={10}
                style={[styles.backBtn, { backgroundColor: palette.card, borderColor: palette.cardBorder }]}
              >
                <MaterialCommunityIcons name={dir.isRTL ? 'arrow-right' : 'arrow-left'} size={24} color={palette.text} />
              </Pressable>
            ) : null}
            <View style={{ flex: 1 }}>
              {title ? (
                <AppText size={22} weight="extrabold" accessibilityRole="header">
                  {title}
                </AppText>
              ) : null}
              {subtitle ? (
                <AppText size={13} tone="secondary">
                  {subtitle}
                </AppText>
              ) : null}
            </View>
            {right}
          </View>
        ) : null}
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {scroll ? (
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {body}
            </ScrollView>
          ) : (
            body
          )}
          {footer ? <View style={[styles.footer, { borderTopColor: palette.divider, backgroundColor: palette.background }]}>{footer}</View> : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

export function SectionTitle({ children, icon, color }: { children: string; icon?: React.ComponentProps<typeof MaterialCommunityIcons>['name']; color?: string }) {
  const { dir, palette } = useTheme();
  return (
    <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 8, marginTop: 4 }}>
      {icon ? <MaterialCommunityIcons name={icon} size={22} color={color ?? palette.textSecondary} /> : null}
      <AppText size={17} weight="bold" accessibilityRole="header">
        {children}
      </AppText>
    </View>
  );
}

export function Row({ children, style, gap = 10 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  const { dir } = useTheme();
  return <View style={[{ flexDirection: dir.row, gap }, style]}>{children}</View>;
}

/** Label/value line used in result tables. */
export function KeyValue({ label, value, strong, color }: { label: string; value: string; strong?: boolean; color?: string }) {
  const { dir, palette } = useTheme();
  return (
    <View style={[styles.kv, { flexDirection: dir.row, borderBottomColor: palette.divider }]} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText size={14} tone="secondary" style={{ flex: 1 }}>
        {label}
      </AppText>
      <AppText size={15} weight={strong ? 'extrabold' : 'bold'} color={color}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 },
  backBtn: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  scroll: { paddingBottom: 32 },
  content: { paddingHorizontal: 16, gap: 14, paddingTop: 8 },
  footer: { paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth },
  kv: { alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, gap: 8 },
});
