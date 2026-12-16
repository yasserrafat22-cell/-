/* Minimal Reanimated stand-in for Jest: the official mock in v4 initialises the
   native worklets runtime, which is unavailable under Node. Only the APIs the app
   uses are covered; animations resolve immediately to their final values. */
import { View } from 'react-native';

const layoutAnim = () => {
  const a: Record<string, unknown> = {};
  for (const k of ['delay', 'duration', 'springify', 'damping', 'easing']) a[k] = () => a;
  return a;
};

const Animated = { View, createAnimatedComponent: <T,>(c: T) => c };

export default Animated;
export const { createAnimatedComponent } = Animated;
export { View };
const rest = {
  FadeIn: layoutAnim(),
  FadeOut: layoutAnim(),
  FadeInDown: layoutAnim(),
  Easing: new Proxy({}, { get: () => (..._a: unknown[]) => (t: number) => t }),
  useSharedValue: <T,>(v: T) => ({ value: v }),
  useAnimatedStyle: (fn: () => object) => fn(),
  withTiming: <T,>(v: T) => v,
  withRepeat: <T,>(v: T) => v,
  withSequence: <T,>(...v: T[]) => v[v.length - 1],
  cancelAnimation: () => undefined,
  useReducedMotion: () => true,
};
export const { FadeIn, FadeOut, FadeInDown, Easing, useSharedValue, useAnimatedStyle, withTiming, withRepeat, withSequence, cancelAnimation, useReducedMotion } = rest;
