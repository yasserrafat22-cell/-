/**
 * Vector illustrations (gradient-shaded for a soft 3D look) for nutrients and the app logo.
 * Drawn as SVG so they work offline, scale on every screen density and add no image weight.
 */
import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

interface P {
  size?: number;
}

export function FlameArt({ size = 96 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="fl1" x1="0.5" y1="0" x2="0.5" y2="1">
          <Stop offset="0" stopColor="#FFE14D" />
          <Stop offset="0.45" stopColor="#FF8A00" />
          <Stop offset="1" stopColor="#FF2D2D" />
        </LinearGradient>
        <LinearGradient id="fl2" x1="0.5" y1="0" x2="0.5" y2="1">
          <Stop offset="0" stopColor="#FFFBE0" />
          <Stop offset="1" stopColor="#FFC83D" />
        </LinearGradient>
      </Defs>
      <Path d="M50 4 C58 22 78 30 78 58 C78 80 64 96 50 96 C34 96 20 82 20 62 C20 44 32 36 36 22 C42 32 44 38 46 42 C50 30 50 18 50 4 Z" fill="url(#fl1)" />
      <Path d="M50 46 C56 56 64 62 64 74 C64 86 58 92 50 92 C42 92 36 86 36 76 C36 66 44 62 46 54 C48 58 50 60 50 46 Z" fill="url(#fl2)" />
    </Svg>
  );
}

export function SteakArt({ size = 64 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="st" cx="0.45" cy="0.4" r="0.6">
          <Stop offset="0" stopColor="#FF6B6B" />
          <Stop offset="1" stopColor="#B3122E" />
        </RadialGradient>
      </Defs>
      <Ellipse cx="52" cy="62" rx="40" ry="14" fill="#000" opacity={0.25} />
      <Path d="M14 50 C10 30 34 18 56 20 C80 22 94 36 88 54 C82 72 58 78 38 72 C24 68 16 62 14 50 Z" fill="#F7E6D5" />
      <Path d="M20 50 C18 34 38 26 56 27 C76 28 86 40 82 53 C77 66 58 70 40 66 C28 63 21 58 20 50 Z" fill="url(#st)" />
      <Path d="M32 44 C42 40 52 48 62 42 M40 56 C50 52 58 58 70 52" stroke="#FFD1D1" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
      <Circle cx="66" cy="38" r="5" fill="#F7E6D5" />
    </Svg>
  );
}

export function OilArt({ size = 64 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="oil" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFE680" />
          <Stop offset="1" stopColor="#E09A00" />
        </LinearGradient>
        <LinearGradient id="olive" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#B5D33D" />
          <Stop offset="1" stopColor="#5E7F12" />
        </LinearGradient>
      </Defs>
      <Rect x="44" y="6" width="14" height="14" rx="3" fill="#8A5A2B" />
      <Path d="M42 20 H60 V30 C72 36 76 46 76 58 V84 C76 90 72 94 66 94 H36 C30 94 26 90 26 84 V58 C26 46 30 36 42 30 Z" fill="url(#oil)" opacity={0.95} />
      <Path d="M34 50 C34 44 38 40 42 38" stroke="#FFF7CC" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Ellipse cx="22" cy="86" rx="10" ry="7" fill="url(#olive)" />
      <Ellipse cx="84" cy="88" rx="9" ry="6" fill="url(#olive)" />
    </Svg>
  );
}

export function RiceArt({ size = 64 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="bowl" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#C58A54" />
          <Stop offset="1" stopColor="#6E4321" />
        </LinearGradient>
        <RadialGradient id="rice" cx="0.5" cy="0.3" r="0.7">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#E3E7EE" />
        </RadialGradient>
      </Defs>
      <Ellipse cx="50" cy="52" rx="38" ry="22" fill="url(#rice)" />
      <G fill="#FFFFFF" opacity={0.9}>
        <Ellipse cx="36" cy="44" rx="4" ry="2" />
        <Ellipse cx="50" cy="38" rx="4" ry="2" />
        <Ellipse cx="62" cy="46" rx="4" ry="2" />
        <Ellipse cx="44" cy="52" rx="4" ry="2" />
      </G>
      <Path d="M10 54 H90 C88 76 72 90 50 90 C28 90 12 76 10 54 Z" fill="url(#bowl)" />
      <Path d="M18 60 C24 72 34 80 46 82" stroke="#E6B98A" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
    </Svg>
  );
}

export function VeggieArt({ size = 64 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="car" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFB347" />
          <Stop offset="1" stopColor="#F05A00" />
        </LinearGradient>
        <RadialGradient id="broc" cx="0.4" cy="0.35" r="0.7">
          <Stop offset="0" stopColor="#7EE07E" />
          <Stop offset="1" stopColor="#1E7A2E" />
        </RadialGradient>
      </Defs>
      <Path d="M8 86 L52 52 C58 48 64 54 60 60 L14 92 C10 94 6 90 8 86 Z" fill="url(#car)" />
      <Path d="M56 50 C60 40 70 38 74 42 M58 54 C68 50 76 54 76 58" stroke="#3FAE3F" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Rect x="66" y="58" width="10" height="26" rx="4" fill="#8BC34A" />
      <Circle cx="62" cy="44" r="13" fill="url(#broc)" />
      <Circle cx="80" cy="42" r="14" fill="url(#broc)" />
      <Circle cx="71" cy="30" r="14" fill="url(#broc)" />
    </Svg>
  );
}

export function WaterArt({ size = 64 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="glass" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#BFF6FF" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#7FD8FF" stopOpacity={0.25} />
        </LinearGradient>
        <LinearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#5BE7FF" />
          <Stop offset="1" stopColor="#0A86C8" />
        </LinearGradient>
      </Defs>
      <Path d="M24 10 H76 L68 92 H32 Z" fill="url(#glass)" stroke="#BFF6FF" strokeWidth={2} />
      <Path d="M28 40 C40 36 56 44 72 38 L68 92 H32 Z" fill="url(#water)" opacity={0.9} />
      <Path d="M34 20 L38 82" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.5} />
    </Svg>
  );
}

export function LogoArt({ size = 120 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#22E6FF" />
          <Stop offset="0.5" stopColor="#2F9BFF" />
          <Stop offset="1" stopColor="#39FF88" />
        </LinearGradient>
        <LinearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#8DFFB5" />
          <Stop offset="1" stopColor="#13B35C" />
        </LinearGradient>
        <LinearGradient id="flame" x1="0.5" y1="0" x2="0.5" y2="1">
          <Stop offset="0" stopColor="#FFE14D" />
          <Stop offset="1" stopColor="#FF3D5A" />
        </LinearGradient>
      </Defs>
      <Circle cx="60" cy="60" r="52" stroke="url(#ring)" strokeWidth={7} fill="#0B1C33" />
      <Path d="M40 30 V56 M34 30 V48 C34 54 46 54 46 48 V30 M40 56 V92" stroke="#E6F1FF" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path d="M62 92 C52 70 60 44 88 32 C92 56 84 80 62 92 Z" fill="url(#leaf)" />
      <Path d="M64 88 C70 70 76 56 86 40" stroke="#0B5E33" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <Path d="M84 96 C78 92 76 86 80 80 C82 84 84 84 85 82 C86 78 85 74 88 70 C94 76 96 84 92 90 C90 94 87 96 84 96 Z" fill="url(#flame)" />
    </Svg>
  );
}
