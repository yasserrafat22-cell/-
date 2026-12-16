import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { LineChart } from '@/components/charts/LineChart';
import { RingProgress } from '@/components/charts/RingProgress';
import { GlowCard } from '@/components/GlowCard';
import { Chip, NumberField, Segmented, TextField, ToggleRow } from '@/components/Inputs';
import { InfoNote } from '@/components/Notices';
import { Screen, SectionTitle } from '@/components/Screen';
import { parseIsoDate } from '@/calculations/ageAnalysis';
import { INPUT_LIMITS } from '@/constants/nutritionStandards';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import { useReminders } from '@/hooks/useReminders';
import type { WaterEntry, WeightEntry } from '@/storage/schema';
import { useTheme } from '@/theme/useTheme';
import { newId, toDateKey } from '@/utils/dates';
import { kgToLb, lbToKg, roundTo } from '@/utils/numbers';
import { dayNumber, filterWeights, isLatestEntry, sortWeights, waterHistory, waterTotalForDay, weightStats, type WeightRange } from '@/utils/tracking';
import { checkNumber } from '@/validation/profileValidation';

export default function TrackingScreen() {
  const [tab, setTab] = useState<'weight' | 'water'>('weight');
  const { t } = useI18n();
  return (
    <Screen title={t('trackingTitle')} inTabs>
      <Segmented
        options={[
          { value: 'weight', label: t('weightTracking') },
          { value: 'water', label: t('waterTracking') },
        ]}
        value={tab}
        onChange={setTab}
        accent={tab === 'weight' ? 'protein' : 'water'}
        testID="tracking-tabs"
      />
      {tab === 'weight' ? <WeightSection /> : <WaterSection />}
    </Screen>
  );
}

function WeightSection() {
  const { state, update, today } = useAppStore();
  const { t, n } = useI18n();
  const { dir, palette, accent } = useTheme();
  const unit = state.settings.weightUnit;
  const conv = (kg: number) => (unit === 'lb' ? kgToLb(kg) : kg);
  const uLabel = unit === 'lb' ? t('lb') : t('kg');
  const [range, setRange] = useState<WeightRange>('month');
  const [editId, setEditId] = useState<string | null>(null);
  const [weight, setWeight] = useState('');
  const [date, setDate] = useState(toDateKey(today));
  const [submitted, setSubmitted] = useState(false);

  const wRange = unit === 'lb'
    ? { min: roundTo(kgToLb(INPUT_LIMITS.weightKg.min)), max: roundTo(kgToLb(INPUT_LIMITS.weightKg.max)) }
    : INPUT_LIMITS.weightKg;
  const wCheck = checkNumber(weight, wRange);
  const d = parseIsoDate(date);
  const dateError = !d ? 'err_invalidDate' : date > toDateKey(today) ? 'err_futureDate' : null;

  const stats = weightStats(state.weightLog);
  const target = state.profile?.targetWeightKg;
  const shown = filterWeights(state.weightLog, range, today);

  const save = () => {
    setSubmitted(true);
    if (wCheck.error || dateError) return;
    const kg = unit === 'lb' ? lbToKg(wCheck.value!) : wCheck.value!;
    const entry: WeightEntry = { id: editId ?? newId(), date, weightKg: kg };
    update((s) => {
      const log = editId ? s.weightLog.map((e) => (e.id === editId ? entry : e)) : [...s.weightLog, entry];
      const latest = isLatestEntry(log, entry);
      return { ...s, weightLog: log, profile: latest && s.profile ? { ...s.profile, weightKg: kg } : s.profile };
    });
    setEditId(null);
    setWeight('');
    setDate(toDateKey(today));
    setSubmitted(false);
  };

  const remove = (id: string) =>
    Alert.alert(t('deleteConfirmTitle'), t('deleteConfirmBody'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: () => update((s) => ({ ...s, weightLog: s.weightLog.filter((e) => e.id !== id) })) },
    ]);

  const sorted = sortWeights(state.weightLog).reverse();

  return (
    <>
      <View style={{ flexDirection: dir.row, gap: 10 }}>
        {(
          [
            [t('currentWeight'), stats.current ?? state.profile?.weightKg ?? null],
            [t('targetWeight'), target ?? null],
            [t('startWeight'), stats.start],
          ] as const
        ).map(([label, v]) => (
          <GlowCard key={label} style={{ flex: 1 }} accent="protein" contentStyle={{ padding: 10 }}>
            <AppText size={12} tone="secondary" align="center">
              {label}
            </AppText>
            <AppText size={20} weight="extrabold" align="center">
              {v === null ? '—' : n(conv(v), 1)}
            </AppText>
            <AppText size={11} tone="muted" align="center">
              {uLabel}
            </AppText>
          </GlowCard>
        ))}
      </View>
      {stats.change !== null ? (
        <GlowCard>
          <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 8 }}>
            <MaterialCommunityIcons name={stats.change <= 0 ? 'trending-down' : 'trending-up'} size={26} color={accent('protein').solid} />
            <AppText style={{ flex: 1 }} tone="secondary">
              {t('change')}
            </AppText>
            <AppText weight="extrabold" size={18}>
              {`${stats.change > 0 ? '+' : ''}${n(conv(stats.change), 1)} ${uLabel}`}
            </AppText>
          </View>
        </GlowCard>
      ) : null}

      <GlowCard accent="protein">
        <View style={{ gap: 10 }}>
          <Segmented
            options={[
              { value: 'week', label: t('weekly') },
              { value: 'month', label: t('monthly') },
              { value: 'all', label: t('all') },
            ]}
            value={range}
            onChange={setRange}
            accent="protein"
          />
          {shown.length > 0 ? (
            <LineChart
              points={shown.map((e) => ({ x: dayNumber(e.date), y: conv(e.weightKg), label: e.date.slice(5).replace('-', '/') }))}
              color={accent('protein').solid}
              yDecimals={1}
              accessibilityLabel={shown.map((e) => `${e.date}: ${n(conv(e.weightKg), 1)}`).join(', ')}
            />
          ) : (
            <AppText tone="muted" align="center">
              {t('noData')}
            </AppText>
          )}
        </View>
      </GlowCard>

      <SectionTitle icon="scale-bathroom">{editId ? t('edit') : t('logWeight')}</SectionTitle>
      <GlowCard>
        <View style={{ gap: 12 }}>
          <NumberField
            label={t('weight')}
            value={weight}
            onChangeText={setWeight}
            unit={uLabel}
            error={submitted && wCheck.error ? (wCheck.error === 'outOfRange' ? t('err_outOfRange', { min: n(wRange.min), max: n(wRange.max) }) : t(`err_${wCheck.error}`)) : null}
            testID="log-weight"
          />
          <TextField label={t('date')} value={date} onChangeText={setDate} hint={t('birthDateHint')} keyboardType="numbers-and-punctuation" maxLength={10} error={submitted && dateError ? t(dateError) : null} testID="log-date" />
          <View style={{ flexDirection: dir.row, gap: 10 }}>
            {editId ? (
              <PrimaryButton
                compact
                variant="outline"
                label={t('cancel')}
                onPress={() => {
                  setEditId(null);
                  setWeight('');
                  setDate(toDateKey(today));
                }}
                style={{ flex: 1 }}
              />
            ) : null}
            <PrimaryButton compact accent="protein" label={t('save')} icon="content-save" onPress={save} style={{ flex: 2 }} testID="log-weight-save" />
          </View>
        </View>
      </GlowCard>

      {sorted.length > 0 ? (
        <>
          <SectionTitle icon="format-list-bulleted">{t('entries')}</SectionTitle>
          <GlowCard>
            {sorted.map((e, i) => {
              const prev = sorted[i + 1];
              const delta = prev ? e.weightKg - prev.weightKg : null;
              return (
                <View key={e.id} style={{ flexDirection: dir.row, alignItems: 'center', gap: 8, paddingVertical: 8, borderBottomWidth: i < sorted.length - 1 ? 0.5 : 0, borderColor: palette.divider }}>
                  <AppText style={{ flex: 1 }} tone="secondary">
                    {e.date}
                  </AppText>
                  <AppText weight="bold">{`${n(conv(e.weightKg), 1)} ${uLabel}`}</AppText>
                  {delta !== null ? (
                    <AppText size={12} tone="muted" style={{ minWidth: 48 }} align="center">
                      {`${delta > 0 ? '+' : ''}${n(conv(delta), 1)}`}
                    </AppText>
                  ) : (
                    <View style={{ minWidth: 48 }} />
                  )}
                  <Pressable
                    onPress={() => {
                      setEditId(e.id);
                      setWeight(String(roundTo(conv(e.weightKg), 1)));
                      setDate(e.date);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${t('edit')} ${e.date}`}
                    hitSlop={8}
                  >
                    <MaterialCommunityIcons name="pencil" size={22} color={palette.textSecondary} />
                  </Pressable>
                  <Pressable onPress={() => remove(e.id)} accessibilityRole="button" accessibilityLabel={`${t('delete')} ${e.date}`} hitSlop={8}>
                    <MaterialCommunityIcons name="trash-can-outline" size={22} color={palette.danger} />
                  </Pressable>
                </View>
              );
            })}
          </GlowCard>
        </>
      ) : null}
      <PrimaryButton variant="outline" accent="fiber" label={t('history')} icon="history" onPress={() => router.push('/history')} />
      <InfoNote text={t('noPromise')} />
    </>
  );
}

function WaterSection() {
  const { state, update, outcome, today } = useAppStore();
  const { t, n } = useI18n();
  const { dir, palette, accent } = useTheme();
  const [custom, setCustom] = useState('');
  const { reminders: rem, apply: applyReminders, message: reminderMsg } = useReminders();
  const day = toDateKey(today);
  const total = waterTotalForDay(state.waterLog, day);
  const r = outcome?.ok ? outcome.result : null;
  const personalised = r?.hydration.personalised ?? true;
  const goalMl = r ? r.hydration.beverageL * 1000 : null;
  const a = accent('water');
  const todayEntries = state.waterLog.filter((e) => e.day === day).sort((x, y) => y.at.localeCompare(x.at));
  const customCheck = checkNumber(custom, { min: 1, max: 3000 }, { integer: true });

  const add = (ml: number) => {
    const now = new Date();
    const entry: WaterEntry = { id: newId(), at: now.toISOString(), day: toDateKey(now), ml };
    update((s) => ({ ...s, waterLog: [...s.waterLog, entry] }));
  };
  const remove = (id: string) => update((s) => ({ ...s, waterLog: s.waterLog.filter((e) => e.id !== id) }));


  return (
    <>
      <GlowCard accent="water" filled>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <AppText weight="bold" size={16}>
            {t('todayFluids')}
          </AppText>
          <RingProgress
            progress={personalised && goalMl ? total / goalMl : 0}
            from={a.from}
            to={a.to}
            size={190}
            accessibilityLabel={`${t('todayFluids')}: ${n(total)} ${t('ml')}`}
          >
            <MaterialCommunityIcons name="water" size={30} color={a.solid} />
            <AnimatedNumber value={total} size={30} weight="extrabold" align="center" testID="water-today" />
            <AppText size={13} tone="secondary" align="center">
              {personalised && goalMl ? `/ ${n(goalMl)} ${t('ml')}` : t('ml')}
            </AppText>
          </RingProgress>
          {personalised && r ? (
            <AppText size={12} tone="secondary" align="center">
              {t('fluidGoal', { l: n(r.hydration.beverageL, 1) })} · {t('totalWater')}: {n(r.hydration.totalWaterL, 1)} {t('L')}
            </AppText>
          ) : r ? (
            <InfoNote text={t('w_fluidRestriction')} accent="heart" />
          ) : null}
        </View>
      </GlowCard>

      <View style={{ flexDirection: dir.row, gap: 10 }}>
        {[150, 250, 500].map((ml) => (
          <PrimaryButton key={ml} compact accent="water" label={`+${n(ml)} ${t('ml')}`} icon="cup-water" onPress={() => add(ml)} style={{ flex: 1 }} testID={`water-add-${ml}`} />
        ))}
      </View>
      <View style={{ flexDirection: dir.row, gap: 10, alignItems: 'flex-end' }}>
        <View style={{ flex: 2 }}>
          <NumberField label={t('customAmount')} value={custom} onChangeText={setCustom} unit={t('ml')} keyboardType="number-pad" error={custom !== '' && customCheck.error ? t('err_outOfRange', { min: 1, max: n(3000) }) : null} testID="water-custom" />
        </View>
        <PrimaryButton
          compact
          accent="water"
          label={t('add')}
          icon="plus"
          disabled={!customCheck.value}
          onPress={() => {
            if (customCheck.value) {
              add(customCheck.value);
              setCustom('');
            }
          }}
          style={{ flex: 1, marginBottom: 2 }}
          testID="water-custom-add"
        />
      </View>

      {todayEntries.length > 0 ? (
        <>
          <SectionTitle icon="format-list-bulleted">{t('todayLog')}</SectionTitle>
          <GlowCard>
            {todayEntries.map((e) => (
              <View key={e.id} style={{ flexDirection: dir.row, alignItems: 'center', gap: 8, paddingVertical: 6 }}>
                <MaterialCommunityIcons name="cup-water" size={20} color={a.solid} />
                <AppText style={{ flex: 1 }} tone="secondary">
                  {new Date(e.at).toLocaleTimeString(state.settings.language === 'ar' ? 'ar' : 'en', { hour: '2-digit', minute: '2-digit' })}
                </AppText>
                <AppText weight="bold">{`${n(e.ml)} ${t('ml')}`}</AppText>
                <Pressable onPress={() => remove(e.id)} accessibilityRole="button" accessibilityLabel={`${t('delete')} ${n(e.ml)} ${t('ml')}`} hitSlop={8}>
                  <MaterialCommunityIcons name="trash-can-outline" size={22} color={palette.danger} />
                </Pressable>
              </View>
            ))}
          </GlowCard>
        </>
      ) : null}

      <SectionTitle icon="calendar-week">{t('previousDays')}</SectionTitle>
      <GlowCard>
        {waterHistory(state.waterLog, 7, today).map((h) => (
          <View key={h.day} style={{ flexDirection: dir.row, alignItems: 'center', gap: 8, paddingVertical: 4 }}>
            <AppText size={13} tone="secondary" style={{ width: 90 }}>
              {h.day.slice(5).replace('-', '/')}
            </AppText>
            <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: palette.inputBg, overflow: 'hidden', alignItems: dir.alignStart }}>
              <View style={{ width: `${Math.min(100, goalMl ? (h.ml / goalMl) * 100 : 0)}%`, height: '100%', backgroundColor: a.solid, borderRadius: 5 }} />
            </View>
            <AppText size={13} weight="bold" style={{ width: 70 }} align="end">
              {n(h.ml)}
            </AppText>
          </View>
        ))}
      </GlowCard>

      <SectionTitle icon="bell-ring-outline">{t('reminders')}</SectionTitle>
      <GlowCard>
        <View style={{ gap: 10 }}>
          <ToggleRow
            label={t('remindersEnable')}
            description={t('remindersEvery', { h: n(rem.intervalHours), from: n(rem.fromHour), to: n(rem.toHour) })}
            value={rem.enabled}
            onChange={(enabled) => applyReminders({ ...rem, enabled })}
            testID="reminders-toggle"
          />
          {rem.enabled ? (
            <>
              <AppText size={13} tone="secondary">
                {t('intervalHours')}
              </AppText>
              <View style={{ flexDirection: dir.row, gap: 8, flexWrap: 'wrap' }}>
                {[1, 2, 3, 4].map((h) => (
                  <Chip key={h} label={n(h)} selected={rem.intervalHours === h} onPress={() => applyReminders({ ...rem, intervalHours: h })} accent="water" />
                ))}
              </View>
              <AppText size={13} tone="secondary">
                {t('fromHour')}
              </AppText>
              <View style={{ flexDirection: dir.row, gap: 8, flexWrap: 'wrap' }}>
                {[6, 7, 8, 9, 10].map((h) => (
                  <Chip key={h} label={`${n(h)}:00`} selected={rem.fromHour === h} onPress={() => applyReminders({ ...rem, fromHour: h })} accent="water" />
                ))}
              </View>
              <AppText size={13} tone="secondary">
                {t('toHour')}
              </AppText>
              <View style={{ flexDirection: dir.row, gap: 8, flexWrap: 'wrap' }}>
                {[18, 19, 20, 21, 22].map((h) => (
                  <Chip key={h} label={`${n(h)}:00`} selected={rem.toHour === h} onPress={() => applyReminders({ ...rem, toHour: h })} accent="water" />
                ))}
              </View>
            </>
          ) : null}
          {reminderMsg ? (
            <AppText size={13} color={palette.warning}>
              {reminderMsg}
            </AppText>
          ) : null}
        </View>
      </GlowCard>
      {r && r.input.ageYears >= 65 ? <InfoNote text={t('w_olderAdultHydration')} accent="primary" /> : null}
    </>
  );
}
