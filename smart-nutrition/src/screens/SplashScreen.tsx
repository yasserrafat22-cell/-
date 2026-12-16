import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { AppText } from '@/components/AppText';
import { LogoArt } from '@/components/Illustrations';
import { useAppStore, useI18n } from '@/hooks/AppStore';

/** Short branded intro with a neon pulse, then routes to onboarding, profile, activity or the dashboard. */
export default function SplashScreenView() {
  const { state } = useAppStore();
  const { t } = useI18n();
  const scale = useSharedValue(0.7);
  const glow = useSharedValue(0.2);
  const target = !state.onboardingDone ? '/onboarding' : !state.profile ? '/profile' : !state.activity ? '/activity' : '/(tabs)';

  useEffect(() => {
    scale.value = withTiming(1, { duration: 650, easing: Easing.out(Easing.back(1.6)) });
    glow.value = withRepeat(withSequence(withTiming(0.85, { duration: 600 }), withTiming(0.35, { duration: 600 })), 2, true);
    const id = setTimeout(() => router.replace(target), 1300);
    return () => clearTimeout(id);
  }, [scale, glow, target]);

  const logoStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <LinearGradient colors={['#071426', '#0A1F3D', '#071426']} style={styles.root}>
      <View style={styles.center}>
        <View style={styles.logoWrap}>
          <Animated.View style={[styles.glow, glowStyle]} />
          <Animated.View style={logoStyle}>
            <LogoArt size={150} />
          </Animated.View>
        </View>
        <AppText size={32} weight="extrabold" align="center" color="#FFFFFF" style={styles.title}>
          Smart Nutrition
        </AppText>
        <AppText size={15} align="center" color="#A5B4CC">
          {t('appTagline')}
        </AppText>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 6 },
  logoWrap: { alignItems: 'center', justifyContent: 'center', width: 230, height: 230 },
  glow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#22D3FF33',
    shadowColor: '#22D3FF',
    shadowRadius: 50,
    shadowOpacity: 1,
    shadowOffset: { width: 0, height: 0 },
  },
  title: { marginTop: 10, textShadowColor: '#22D3FF', textShadowRadius: 18 },
});
