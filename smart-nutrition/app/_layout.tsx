import {
  Cairo_400Regular,
  Cairo_600SemiBold,
  Cairo_700Bold,
  Cairo_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/cairo';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import React, { useEffect } from 'react';
import { I18nManager, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppStoreProvider, useAppStore } from '@/hooks/AppStore';
import { darkPalette, lightPalette } from '@/theme/colors';

SplashScreen.preventAutoHideAsync().catch(() => undefined);
// Direction is handled per language in JS (see src/theme/useTheme.ts).
I18nManager.allowRTL(false);
I18nManager.forceRTL(false);

function Navigator() {
  const { ready, state } = useAppStore();
  const [fontsLoaded, fontError] = useFonts({ Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold, Cairo_800ExtraBold });
  const done = ready && (fontsLoaded || !!fontError);
  useEffect(() => {
    if (done) SplashScreen.hideAsync().catch(() => undefined);
  }, [done]);
  const bg = state.settings.theme === 'light' ? lightPalette.background : darkPalette.background;
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(bg).catch(() => undefined);
  }, [bg]);
  if (!done) return <View style={{ flex: 1, backgroundColor: darkPalette.background }} />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: bg }, animation: 'fade_from_bottom' }}>
      <Stack.Screen name="index" options={{ animation: 'none' }} />
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <Navigator />
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
