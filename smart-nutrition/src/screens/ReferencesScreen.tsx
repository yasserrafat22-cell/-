import * as Linking from 'expo-linking';
import React from 'react';
import { View } from 'react-native';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { GlowCard } from '@/components/GlowCard';
import { InfoNote } from '@/components/Notices';
import { KeyValue, Screen, SectionTitle } from '@/components/Screen';
import { activityFactors, ACTIVITY_LEVELS } from '@/constants/activityFactors';
import { DEFAULT_MACRO_SPLIT, ENGINE_VERSION, goalFactors } from '@/constants/nutritionStandards';
import { APP_DEFAULTS_NOTE, SCIENTIFIC_REFERENCES } from '@/constants/scientificReferences';
import { useI18n } from '@/hooks/AppStore';

export default function ReferencesScreen() {
  const { t, n, language } = useI18n();
  return (
    <Screen title={t('referencesTitle')} subtitle={`${t('engineVersion')}: ${ENGINE_VERSION}`} back>
      <InfoNote text={t('referenceVsEstimate')} icon="scale-balance" accent="primary" />
      {SCIENTIFIC_REFERENCES.map((r) => (
        <GlowCard key={r.id} testID={`ref-${r.id}`}>
          <View style={{ gap: 6 }}>
            <AppText weight="bold" size={16}>
              {r.name[language]}
            </AppText>
            {r.formula ? (
              <View>
                <AppText size={12} tone="secondary">
                  {t('formula')}
                </AppText>
                <AppText size={13} selectable style={{ writingDirection: 'ltr', textAlign: 'left' }}>
                  {r.formula}
                </AppText>
              </View>
            ) : null}
            {r.variables ? <KeyValue label={t('variables')} value={r.variables[language]} /> : null}
            {r.units ? <KeyValue label={t('units')} value={r.units[language]} /> : null}
            <KeyValue label={t('year')} value={r.year} />
            <AppText size={12} tone="secondary" selectable style={{ writingDirection: 'ltr', textAlign: 'left' }}>
              {r.citation}
              {r.doi ? `  DOI: ${r.doi}` : ''}
            </AppText>
            <AppText size={12} tone="muted">
              {`${t('limitations')}: ${r.limitations[language]}`}
            </AppText>
            {r.url ? <PrimaryButton compact variant="outline" label={t('openLink')} icon="open-in-new" onPress={() => Linking.openURL(r.url!)} /> : null}
          </View>
        </GlowCard>
      ))}
      <SectionTitle icon="cog-outline">{t('appDefaults')}</SectionTitle>
      <GlowCard>
        {ACTIVITY_LEVELS.map((l) => (
          <KeyValue key={l} label={t(`lvl_${l}`)} value={n(activityFactors[l], 3)} />
        ))}
        <KeyValue label={t('goalLose')} value={`× ${n(goalFactors.lose, 2)}`} />
        <KeyValue label={t('goalMaintain')} value={`× ${n(goalFactors.maintain, 2)}`} />
        <KeyValue label={t('goalGain')} value={`× ${n(goalFactors.gain, 2)}`} />
        <KeyValue label={t('macroSplit')} value={`${DEFAULT_MACRO_SPLIT.proteinPct} / ${DEFAULT_MACRO_SPLIT.fatPct} / ${DEFAULT_MACRO_SPLIT.carbPct} %`} />
        <AppText size={12} tone="muted" style={{ marginTop: 8 }}>
          {APP_DEFAULTS_NOTE[language]}
        </AppText>
      </GlowCard>
    </Screen>
  );
}
