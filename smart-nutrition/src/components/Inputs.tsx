import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import type { AccentKey } from '@/theme/colors';
import { fonts, radius } from '@/theme/typography';
import { useTheme } from '@/theme/useTheme';
import { parseLocaleNumber } from '@/utils/numbers';
import { AppText } from './AppText';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
  placeholder?: string;
  unit?: string;
  error?: string | null;
  hint?: string;
  keyboardType?: KeyboardTypeOptions;
  testID?: string;
  maxLength?: number;
}

export function TextField({ label, value, onChangeText, placeholder, unit, error, hint, keyboardType = 'default', testID, maxLength }: FieldProps) {
  const { palette, dir } = useTheme();
  return (
    <View style={styles.field}>
      <AppText weight="semibold" size={14} tone="secondary">
        {label}
      </AppText>
      <View
        style={[
          styles.inputWrap,
          { flexDirection: dir.row, backgroundColor: palette.inputBg, borderColor: error ? palette.danger : palette.cardBorder },
        ]}
      >
        <TextInput
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={palette.textMuted}
          keyboardType={keyboardType}
          accessibilityLabel={label}
          accessibilityHint={hint}
          maxLength={maxLength}
          style={[styles.input, { color: palette.text, textAlign: dir.textAlign, writingDirection: dir.writingDirection }]}
        />
        {unit ? (
          <AppText tone="secondary" weight="semibold" size={14}>
            {unit}
          </AppText>
        ) : null}
      </View>
      {error ? (
        <AppText size={13} color={palette.danger} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText size={12} tone="muted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

export function NumberField(props: FieldProps) {
  return <TextField keyboardType="decimal-pad" {...props} />;
}

/** Large ± stepper (elder-friendly) bound to a text value, as in the reference design. */
export function Stepper({
  label,
  value,
  onChangeText,
  step = 1,
  min,
  max,
  unit,
  decimals = 1,
  testID,
  icon,
}: {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
  step?: number;
  min: number;
  max: number;
  unit?: string;
  decimals?: number;
  testID?: string;
  icon?: IconName;
}) {
  const { palette, dir } = useTheme();
  const bump = (delta: number) => {
    const cur = parseLocaleNumber(value) ?? min;
    const next = Math.min(max, Math.max(min, Math.round((cur + delta) * 10 ** decimals) / 10 ** decimals));
    onChangeText(String(next));
  };
  return (
    <View style={[styles.stepper, { flexDirection: dir.row, backgroundColor: palette.inputBg, borderColor: palette.cardBorder }]}>
      <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 6, flexShrink: 1 }}>
        {icon ? <MaterialCommunityIcons name={icon} size={26} color={palette.text} /> : null}
        <AppText weight="bold" size={15} numberOfLines={2} style={{ flexShrink: 1 }}>
          {label}
        </AppText>
      </View>
      <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 8 }}>
        <StepBtn icon="minus" onPress={() => bump(-step)} label={`${label} −`} />
        <TextInput
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          accessibilityLabel={`${label}${unit ? ` (${unit})` : ''}`}
          style={[styles.stepInput, { color: palette.text, backgroundColor: palette.card, borderColor: palette.cardBorder }]}
        />
        <StepBtn icon="plus" onPress={() => bump(step)} label={`${label} +`} />
      </View>
    </View>
  );
}

function StepBtn({ icon, onPress, label }: { icon: IconName; onPress: () => void; label: string }) {
  const { palette } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [styles.stepBtn, { borderColor: palette.cardBorder, backgroundColor: palette.card, opacity: pressed ? 0.7 : 1 }]}
    >
      <MaterialCommunityIcons name={icon} size={22} color={palette.text} />
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, icon, accent = 'primary', testID }: { label: string; selected: boolean; onPress: () => void; icon?: IconName; accent?: AccentKey; testID?: string }) {
  const { palette, dir, accent: getAccent } = useTheme();
  const a = getAccent(accent);
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.chip,
        {
          flexDirection: dir.row,
          borderColor: selected ? a.solid : palette.cardBorder,
          backgroundColor: selected ? `${a.from}26` : palette.inputBg,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={18} color={selected ? a.solid : palette.textSecondary} /> : null}
      <AppText size={14} weight={selected ? 'bold' : 'semibold'} color={selected ? palette.text : palette.textSecondary}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function ChoiceCard({
  title,
  description,
  selected,
  onPress,
  icon,
  accent = 'primary',
  testID,
  role = 'radio',
}: {
  title: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  accent?: AccentKey;
  testID?: string;
  role?: 'radio' | 'checkbox';
}) {
  const { palette, dir, accent: getAccent } = useTheme();
  const a = getAccent(accent);
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={description ? `${title}. ${description}` : title}
      style={({ pressed }) => [
        styles.choice,
        {
          flexDirection: dir.row,
          borderColor: selected ? a.solid : palette.cardBorder,
          backgroundColor: selected ? `${a.from}1F` : palette.card,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {icon ? (
        <View style={[styles.choiceIcon, { backgroundColor: selected ? `${a.from}33` : palette.inputBg }]}>
          <MaterialCommunityIcons name={icon} size={26} color={selected ? a.solid : palette.textSecondary} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <AppText weight="bold" size={15}>
          {title}
        </AppText>
        {description ? (
          <AppText size={13} tone="secondary">
            {description}
          </AppText>
        ) : null}
      </View>
      <MaterialCommunityIcons
        name={selected ? (role === 'radio' ? 'radiobox-marked' : 'checkbox-marked') : role === 'radio' ? 'radiobox-blank' : 'checkbox-blank-outline'}
        size={24}
        color={selected ? a.solid : palette.textMuted}
      />
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  accent = 'primary',
  testID,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  accent?: AccentKey;
  testID?: string;
}) {
  const { palette, dir, accent: getAccent } = useTheme();
  const a = getAccent(accent);
  return (
    <View testID={testID} accessibilityRole="radiogroup" style={[styles.segmented, { flexDirection: dir.row, backgroundColor: palette.inputBg, borderColor: palette.cardBorder }]}>
      {options.map((o) => {
        const sel = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: sel }}
            accessibilityLabel={o.label}
            style={[styles.segment, sel && { backgroundColor: `${a.from}33`, borderColor: a.solid, borderWidth: 1.5 }]}
          >
            <AppText size={14} weight={sel ? 'bold' : 'semibold'} align="center" color={sel ? palette.text : palette.textSecondary} numberOfLines={2}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ToggleRow({ label, value, onChange, description, testID }: { label: string; value: boolean; onChange: (v: boolean) => void; description?: string; testID?: string }) {
  const { palette, dir, accent } = useTheme();
  return (
    <View style={[styles.toggle, { flexDirection: dir.row }]}>
      <View style={{ flex: 1 }}>
        <AppText weight="semibold" size={15}>
          {label}
        </AppText>
        {description ? (
          <AppText size={12} tone="muted">
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        testID={testID}
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ true: accent('primary').solid, false: palette.cardBorder }}
        thumbColor="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  inputWrap: { alignItems: 'center', borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: 14, minHeight: 54, gap: 8 },
  input: { flex: 1, fontFamily: fonts.semibold, fontSize: 17, paddingVertical: 10 },
  stepper: { alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderRadius: radius.lg, padding: 10, gap: 8 },
  stepInput: { width: 96, height: 50, borderRadius: 14, borderWidth: 1.5, textAlign: 'center', fontFamily: fonts.bold, fontSize: 22 },
  stepBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chip: { alignItems: 'center', gap: 6, borderRadius: radius.pill, borderWidth: 1.5, paddingHorizontal: 14, minHeight: 44 },
  choice: { alignItems: 'center', gap: 12, borderRadius: radius.md, borderWidth: 1.5, padding: 12, minHeight: 64 },
  choiceIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  segmented: { borderRadius: radius.md, borderWidth: 1, padding: 4, gap: 4 },
  segment: { flex: 1, minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, borderWidth: 1.5, borderColor: 'transparent' },
  toggle: { alignItems: 'center', gap: 12, minHeight: 52 },
});
