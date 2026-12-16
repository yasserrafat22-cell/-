import { MaterialCommunityIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router, type Href } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { GlowCard } from '@/components/GlowCard';
import { ChoiceCard, NumberField, Segmented, ToggleRow } from '@/components/Inputs';
import { InfoNote } from '@/components/Notices';
import { Screen, SectionTitle } from '@/components/Screen';
import { DEFAULT_MACRO_SPLIT, ENGINE_VERSION } from '@/constants/nutritionStandards';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import { useReminders } from '@/hooks/useReminders';
import { exportBackup, pickBackup } from '@/services/backupService';
import { cancelWaterReminders } from '@/services/notificationService';
import { useTheme } from '@/theme/useTheme';
import type { RmrEquation } from '@/types';
import { parseLocaleNumber } from '@/utils/numbers';
import { validateMacroSplit } from '@/validation/engineValidation';

type Icon = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

function LinkRow({ label, icon, href, onPress, danger, testID }: { label: string; icon: Icon; href?: Href; onPress?: () => void; danger?: boolean; testID?: string }) {
  const { dir, palette } = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress ?? (() => href && router.push(href))}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ flexDirection: dir.row, alignItems: 'center', gap: 12, minHeight: 52, opacity: pressed ? 0.7 : 1 })}
    >
      <MaterialCommunityIcons name={icon} size={24} color={danger ? palette.danger : palette.textSecondary} />
      <AppText weight="semibold" style={{ flex: 1 }} color={danger ? palette.danger : undefined}>
        {label}
      </AppText>
      <MaterialCommunityIcons name={dir.isRTL ? 'chevron-left' : 'chevron-right'} size={24} color={palette.textMuted} />
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { state, update, replaceState, resetAll } = useAppStore();
  const { t, n } = useI18n();
  const { dir, palette } = useTheme();
  const { reminders, apply, message } = useReminders();
  const s = state.settings;
  const set = <K extends keyof typeof s>(k: K, v: (typeof s)[K]) => update((st) => ({ ...st, settings: { ...st.settings, [k]: v } }));

  const [p, setP] = useState(String(s.macroSplit.proteinPct));
  const [f, setF] = useState(String(s.macroSplit.fatPct));
  const [c, setC] = useState(String(s.macroSplit.carbPct));
  const split = { proteinPct: parseLocaleNumber(p) ?? Number.NaN, fatPct: parseLocaleNumber(f) ?? Number.NaN, carbPct: parseLocaleNumber(c) ?? Number.NaN };
  const splitErrors = validateMacroSplit(split);
  const sum = split.proteinPct + split.fatPct + split.carbPct;

  const doImport = async () => {
    try {
      const res = await pickBackup();
      if (!res) return;
      if ('error' in res) {
        Alert.alert(t('error'), t('importFailed'));
        return;
      }
      replaceState({ ...res.state, onboardingDone: true });
      setP(String(res.state.settings.macroSplit.proteinPct));
      setF(String(res.state.settings.macroSplit.fatPct));
      setC(String(res.state.settings.macroSplit.carbPct));
      Alert.alert(t('done'), t('importSuccess'));
    } catch (e) {
      Alert.alert(t('error'), e instanceof Error ? e.message : String(e));
    }
  };

  const doExport = async () => {
    try {
      await exportBackup(state);
    } catch (e) {
      Alert.alert(t('error'), e instanceof Error ? e.message : String(e));
    }
  };

  const deleteAll = () =>
    Alert.alert(t('deleteAll'), t('deleteAllBody'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await cancelWaterReminders().catch(() => undefined);
          await resetAll();
          router.replace('/onboarding');
        },
      },
    ]);

  const equations: { v: RmrEquation; disabled?: boolean }[] = [
    { v: 'mifflin' },
    { v: 'harrisBenedict' },
    { v: 'cunningham', disabled: state.profile?.bodyFatPercent === undefined },
  ];

  return (
    <Screen title={t('settingsTitle')} inTabs>
      <GlowCard>
        <LinkRow label={t('editProfile')} icon="account-edit" href="/profile?mode=edit" testID="settings-profile" />
        <LinkRow label={t('editActivity')} icon="run" href="/activity?mode=edit" />
        <LinkRow label={t('editGoal')} icon="bullseye-arrow" href="/profile?mode=edit" />
      </GlowCard>

      <SectionTitle icon="palette-outline">{t('appearance')}</SectionTitle>
      <GlowCard>
        <View style={{ gap: 12 }}>
          <ToggleRow label={t('darkMode')} value={s.theme === 'dark'} onChange={(v) => set('theme', v ? 'dark' : 'light')} testID="dark-toggle" />
          <AppText size={13} tone="secondary">
            {t('language')}
          </AppText>
          <Segmented
            options={[
              { value: 'ar', label: t('arabic') },
              { value: 'en', label: t('english') },
            ]}
            value={s.language}
            onChange={(v) => set('language', v)}
            testID="language"
          />
          <AppText size={13} tone="secondary">
            {t('numerals')}
          </AppText>
          <Segmented
            options={[
              { value: 'western', label: t('numeralsWestern') },
              { value: 'arabic', label: t('numeralsArabic') },
            ]}
            value={s.numerals}
            onChange={(v) => set('numerals', v)}
          />
          <AppText size={13} tone="secondary">
            {t('units')}
          </AppText>
          <View style={{ flexDirection: dir.row, gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Segmented
                options={[
                  { value: 'kg', label: t('kg') },
                  { value: 'lb', label: t('lb') },
                ]}
                value={s.weightUnit}
                onChange={(v) => set('weightUnit', v)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Segmented
                options={[
                  { value: 'cm', label: t('cm') },
                  { value: 'in', label: t('in') },
                ]}
                value={s.heightUnit}
                onChange={(v) => set('heightUnit', v)}
              />
            </View>
          </View>
        </View>
      </GlowCard>

      <SectionTitle icon="flask-outline">{t('advancedMode')}</SectionTitle>
      <GlowCard>
        <ToggleRow label={t('advancedMode')} value={s.advancedMode} onChange={(v) => set('advancedMode', v)} testID="advanced-toggle" />
        {s.advancedMode ? (
          <View style={{ gap: 10, marginTop: 8 }}>
            <AppText weight="bold">{t('rmrEquation')}</AppText>
            {equations.map((e) => (
              <ChoiceCard
                key={e.v}
                title={t(e.v)}
                description={e.disabled ? t('needsBodyFat') : undefined}
                selected={s.rmrEquation === e.v}
                onPress={() => set('rmrEquation', e.v)}
                testID={`eq-${e.v}`}
              />
            ))}
            <AppText weight="bold" style={{ marginTop: 6 }}>
              {t('macroSplit')}
            </AppText>
            <View style={{ flexDirection: dir.row, gap: 8 }}>
              <View style={{ flex: 1 }}>
                <NumberField label={t('protein')} value={p} onChangeText={setP} unit="%" testID="macro-p" />
              </View>
              <View style={{ flex: 1 }}>
                <NumberField label={t('fat')} value={f} onChangeText={setF} unit="%" testID="macro-f" />
              </View>
              <View style={{ flex: 1 }}>
                <NumberField label={t('carbs')} value={c} onChangeText={setC} unit="%" testID="macro-c" />
              </View>
            </View>
            <AppText size={13} weight="bold" color={Math.abs(sum - 100) < 1e-9 ? palette.success : palette.danger}>
              {t('macroSum', { sum: Number.isFinite(sum) ? n(sum, 1) : '—' })}
            </AppText>
            {splitErrors.map((e) => (
              <AppText key={e} size={13} color={palette.danger} testID={`macro-err-${e}`}>
                {t(`macroErr_${e}`)}
              </AppText>
            ))}
            <AppText size={12} tone="muted">
              {t('macroRanges')}
            </AppText>
            <View style={{ flexDirection: dir.row, gap: 10 }}>
              <PrimaryButton
                compact
                variant="outline"
                label={t('restoreDefaults')}
                onPress={() => {
                  setP(String(DEFAULT_MACRO_SPLIT.proteinPct));
                  setF(String(DEFAULT_MACRO_SPLIT.fatPct));
                  setC(String(DEFAULT_MACRO_SPLIT.carbPct));
                  set('macroSplit', { ...DEFAULT_MACRO_SPLIT });
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton compact label={t('save')} icon="content-save" disabled={splitErrors.length > 0} onPress={() => set('macroSplit', split)} style={{ flex: 1 }} testID="macro-save" />
            </View>
          </View>
        ) : null}
      </GlowCard>

      <SectionTitle icon="bell-outline">{t('notifications')}</SectionTitle>
      <GlowCard>
        <ToggleRow
          label={t('remindersEnable')}
          description={t('remindersEvery', { h: n(reminders.intervalHours), from: n(reminders.fromHour), to: n(reminders.toHour) })}
          value={reminders.enabled}
          onChange={(enabled) => apply({ ...reminders, enabled })}
        />
        {message ? (
          <AppText size={13} color={palette.warning}>
            {message}
          </AppText>
        ) : null}
      </GlowCard>

      <SectionTitle icon="database-outline">{t('data')}</SectionTitle>
      <GlowCard>
        <LinkRow label={t('exportData')} icon="export" onPress={doExport} testID="export-backup" />
        <LinkRow label={t('importData')} icon="import" onPress={doImport} testID="import-backup" />
        <LinkRow label={t('history')} icon="history" href="/history" />
        <LinkRow label={t('deleteAll')} icon="delete-forever" onPress={deleteAll} danger testID="delete-all" />
      </GlowCard>

      <GlowCard>
        <LinkRow label={t('privacyPolicy')} icon="shield-lock-outline" href="/privacy" />
        <LinkRow label={t('references')} icon="book-open-variant" href="/references" />
      </GlowCard>
      <InfoNote
        text={`${t('about')}: ${t('aboutBody', { v: Constants.expoConfig?.version ?? '1.0.0', e: ENGINE_VERSION })}`}
        icon="information-outline"
      />
    </Screen>
  );
}
