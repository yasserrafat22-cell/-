import { useMemo } from 'react';
import { I18nManager, type TextStyle, type ViewStyle } from 'react-native';

type FlexStyle = ViewStyle;
import { useAppStore } from '@/hooks/AppStore';
import { isRtlLanguage } from '@/localization';
import { accents, darkPalette, lightPalette, type AccentKey, type Palette } from './colors';

export interface Direction {
  isRTL: boolean;
  row: FlexStyle['flexDirection'];
  rowReverse: FlexStyle['flexDirection'];
  textAlign: TextStyle['textAlign'];
  textAlignEnd: TextStyle['textAlign'];
  alignStart: FlexStyle['alignItems'];
  alignEnd: FlexStyle['alignItems'];
  writingDirection: TextStyle['writingDirection'];
  /** Multiply horizontal translations/icons by this for mirroring. */
  sign: 1 | -1;
}

/**
 * Layout direction is controlled in JS per selected language (native RTL is disabled in app.json),
 * so switching Arabic/English is instant. If the native layer is RTL anyway (e.g. Expo Go on an
 * Arabic device), `flip` compensates.
 */
/** Native layout direction. react-native-web exposes only getConstants(), so never trust a missing value. */
export function nativeIsRTL(): boolean {
  const m = I18nManager as unknown as { isRTL?: boolean; getConstants?: () => { isRTL?: boolean } };
  if (typeof m.isRTL === 'boolean') return m.isRTL;
  return m.getConstants?.().isRTL === true;
}

export function makeDirection(isRTL: boolean, nativeRTL: boolean = nativeIsRTL()): Direction {
  const flip = isRTL !== nativeRTL;
  return {
    isRTL,
    row: flip ? 'row-reverse' : 'row',
    rowReverse: flip ? 'row' : 'row-reverse',
    textAlign: flip ? 'right' : 'left',
    textAlignEnd: flip ? 'left' : 'right',
    alignStart: flip ? 'flex-end' : 'flex-start',
    alignEnd: flip ? 'flex-start' : 'flex-end',
    writingDirection: isRTL ? 'rtl' : 'ltr',
    sign: isRTL ? -1 : 1,
  };
}

export function useTheme(): { palette: Palette; isDark: boolean; dir: Direction; accent: (k: AccentKey) => { from: string; to: string; glow: string; deep: string; solid: string } } {
  const { state } = useAppStore();
  const { theme, language } = state.settings;
  return useMemo(() => {
    const palette = theme === 'light' ? lightPalette : darkPalette;
    const isDark = theme !== 'light';
    return {
      palette,
      isDark,
      dir: makeDirection(isRtlLanguage(language)),
      accent: (k: AccentKey) => ({ ...accents[k], solid: isDark ? accents[k].from : accents[k].deep }),
    };
  }, [theme, language]);
}
