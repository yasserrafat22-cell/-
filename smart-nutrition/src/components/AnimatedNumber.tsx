import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useI18n } from '@/hooks/AppStore';
import { AppText, type AppTextProps } from './AppText';

interface Props extends Omit<AppTextProps, 'children'> {
  value: number;
  decimals?: number;
  duration?: number;
  grouping?: boolean;
}

/** Counter that animates from the previous to the new value. Respects "reduce motion". */
export function AnimatedNumber({ value, decimals = 0, duration = 700, grouping = true, ...textProps }: Props) {
  const { n } = useI18n();
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  const frame = useRef<number | null>(null);
  const reduce = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((r) => (reduce.current = r))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!Number.isFinite(value)) {
      setShown(value);
      return;
    }
    const from = Number.isFinite(fromRef.current) ? fromRef.current : value;
    if (reduce.current || from === value || typeof requestAnimationFrame !== 'function') {
      fromRef.current = value;
      setShown(value);
      return;
    }
    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const cur = from + (value - from) * eased;
      fromRef.current = cur;
      setShown(cur);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [value, duration]);

  return (
    <AppText {...textProps} accessibilityLabel={n(value, decimals, grouping)}>
      {n(shown, decimals, grouping)}
    </AppText>
  );
}
