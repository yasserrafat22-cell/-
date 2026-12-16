import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { GlowCard } from '@/components/GlowCard';
import { InfoNote } from '@/components/Notices';
import { KeyValue, Screen, SectionTitle } from '@/components/Screen';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import { exportHistoryCsv } from '@/services/backupService';
import type { TranslationKey } from '@/localization';
import type { HistoryRecord } from '@/storage/schema';
import { useTheme } from '@/theme/useTheme';

const COMPARE_FIELDS: { key: keyof HistoryRecord; label: TranslationKey; d: number }[] = [
  { key: 'ageYears', label: 'ageMode', d: 0 },
  { key: 'weightKg', label: 'weight', d: 1 },
  { key: 'rmr', label: 'rmrShort', d: 0 },
  { key: 'tdee', label: 'tdeeShort', d: 0 },
  { key: 'targetCalories', label: 'targetCalories', d: 0 },
  { key: 'proteinG', label: 'protein', d: 1 },
  { key: 'fatG', label: 'fat', d: 1 },
  { key: 'carbsG', label: 'carbs', d: 1 },
  { key: 'fiberG', label: 'fiber', d: 1 },
  { key: 'bmi', label: 'bmi', d: 1 },
];

export default function HistoryScreen() {
  const { state, update } = useAppStore();
  const { t, n, language } = useI18n();
  const { dir, palette, accent } = useTheme();
  const [selected, setSelected] = useState<string[]>([]);
  const goalKey = { lose: 'goalLose', maintain: 'goalMaintain', gain: 'goalGain' } as const;
  const fmtDate = (iso: string) => new Date(iso).toLocaleString(language === 'ar' ? 'ar' : 'en', { dateStyle: 'medium', timeStyle: 'short' });

  const toggle = (id: string) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 2 ? [cur[1], id] : [...cur, id]));

  const remove = (id: string) =>
    Alert.alert(t('deleteConfirmTitle'), t('deleteConfirmBody'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: () => {
          update((s) => ({ ...s, history: s.history.filter((h) => h.id !== id) }));
          setSelected((cur) => cur.filter((x) => x !== id));
        },
      },
    ]);

  const pair = selected.map((id) => state.history.find((h) => h.id === id)).filter((h): h is HistoryRecord => !!h);
  const [older, newer] = [...pair].sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return (
    <Screen title={t('historyTitle')} back>
      {state.history.length === 0 ? (
        <InfoNote text={t('noData')} />
      ) : (
        <>
          <InfoNote text={t('compareSelect')} icon="compare-horizontal" />
          {older && newer ? (
            <GlowCard accent="fiber" testID="compare-card">
              <AppText weight="bold" size={16}>
                {t('compare')}
              </AppText>
              <AppText size={12} tone="secondary">
                {fmtDate(older.createdAt)} → {fmtDate(newer.createdAt)}
              </AppText>
              {COMPARE_FIELDS.map((f) => {
                const a = older[f.key] as number;
                const b = newer[f.key] as number;
                const d = b - a;
                return <KeyValue key={f.key} label={t(f.label)} value={`${n(a, f.d)} → ${n(b, f.d)} (${d > 0 ? '+' : ''}${n(d, f.d)})`} />;
              })}
            </GlowCard>
          ) : null}
          <PrimaryButton compact variant="outline" label={t('exportHistory')} icon="file-delimited" onPress={() => exportHistoryCsv(state.history).catch((e) => Alert.alert(t('error'), String(e)))} />
          <SectionTitle icon="history">{`${t('entries')} (${n(state.history.length)})`}</SectionTitle>
          {state.history.map((h) => {
            const sel = selected.includes(h.id);
            return (
              <GlowCard key={h.id} accent={sel ? 'fiber' : undefined} testID={`history-${h.id}`}>
                <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 8 }}>
                  <Pressable onPress={() => toggle(h.id)} accessibilityRole="checkbox" accessibilityState={{ checked: sel }} accessibilityLabel={`${t('compare')} ${fmtDate(h.createdAt)}`} hitSlop={8}>
                    <MaterialCommunityIcons name={sel ? 'checkbox-marked' : 'checkbox-blank-outline'} size={26} color={sel ? accent('fiber').solid : palette.textSecondary} />
                  </Pressable>
                  <AppText weight="bold" style={{ flex: 1 }}>
                    {fmtDate(h.createdAt)}
                  </AppText>
                  <Pressable onPress={() => remove(h.id)} accessibilityRole="button" accessibilityLabel={t('delete')} hitSlop={8}>
                    <MaterialCommunityIcons name="trash-can-outline" size={22} color={palette.danger} />
                  </Pressable>
                </View>
                <KeyValue label={`${t('ageMode')} · ${t('sexForEquations')}`} value={`${n(h.ageYears)} · ${t(h.sex)}`} />
                <KeyValue label={`${t('weight')} · ${t('height')}`} value={`${n(h.weightKg, 1)} ${t('kg')} · ${n(h.heightCm)} ${t('cm')}`} />
                <KeyValue label={t('activity')} value={`${t(`lvl_${h.activityLevel}`)} (${n(h.activityFactor, 3)})`} />
                <KeyValue label={t('goal')} value={t(goalKey[h.appliedGoal])} />
                <KeyValue label={`RMR (${t(h.rmrEquation)})`} value={`${n(h.rmr)} ${t('kcal')}`} />
                <KeyValue label="TDEE" value={`${n(h.tdee)} ${t('kcal')}`} />
                <KeyValue label={t('targetCalories')} value={`${n(h.targetCalories)} ${t('kcal')}`} strong />
                <KeyValue label={`${t('protein')} / ${t('fat')} / ${t('carbs')}`} value={`${n(h.proteinG)} / ${n(h.fatG)} / ${n(h.carbsG)} ${t('g')}`} />
                <KeyValue label={t('fiber')} value={`${n(h.fiberG, 1)} ${t('g')}`} />
                <KeyValue label={t('water')} value={`${n(h.totalWaterL, 1)} / ${n(h.beverageL, 1)} ${t('L')}`} />
                <KeyValue label="BMI" value={n(h.bmi, 1)} />
                <KeyValue label={t('engineVersion')} value={h.engineVersion} />
              </GlowCard>
            );
          })}
        </>
      )}
    </Screen>
  );
}
