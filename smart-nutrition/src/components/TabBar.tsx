import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '@/hooks/AppStore';
import type { TranslationKey } from '@/localization';
import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';

type Icon = React.ComponentProps<typeof MaterialCommunityIcons>['name'];
const META: Record<string, { label: TranslationKey; icon: Icon }> = {
  index: { label: 'tabHome', icon: 'home-variant' },
  calculators: { label: 'tabCalculators', icon: 'calculator-variant-outline' },
  analytics: { label: 'tabAnalytics', icon: 'chart-bar' },
  tracking: { label: 'tabTracking', icon: 'clipboard-text-outline' },
  settings: { label: 'tabSettings', icon: 'cog' },
};

/** Bottom navigation with a glowing active tab. Order mirrors automatically in Arabic. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { palette, dir, accent, isDark } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const a = accent('primary');
  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 8), backgroundColor: palette.background }]}>
      <View style={[styles.bar, { flexDirection: dir.row, backgroundColor: palette.tabBar, borderColor: palette.cardBorder }]}>
        {state.routes.map((route, index) => {
          const meta = META[route.name];
          if (!meta) return null;
          const focused = state.index === index;
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          const content = (
            <>
              <MaterialCommunityIcons name={meta.icon} size={26} color={focused ? '#FFFFFF' : palette.textSecondary} />
              <AppText size={12} weight={focused ? 'bold' : 'semibold'} align="center" color={focused ? '#FFFFFF' : palette.textSecondary} numberOfLines={1}>
                {t(meta.label)}
              </AppText>
            </>
          );
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={t(meta.label)}
              testID={`tab-${route.name}`}
              style={styles.item}
            >
              {focused ? (
                <LinearGradient
                  colors={[a.to, a.deep]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.active, isDark && { shadowColor: a.glow, shadowOpacity: 0.8, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } }]}
                >
                  {content}
                </LinearGradient>
              ) : (
                <View style={styles.inactive}>{content}</View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 10, paddingTop: 6 },
  bar: { borderRadius: 26, borderWidth: 1, padding: 6, gap: 4 },
  item: { flex: 1 },
  active: { borderRadius: 20, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', minHeight: 60 },
  inactive: { borderRadius: 20, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', minHeight: 60 },
});
