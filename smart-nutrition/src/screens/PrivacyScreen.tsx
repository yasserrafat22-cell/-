import React from 'react';
import { AppText } from '@/components/AppText';
import { GlowCard } from '@/components/GlowCard';
import { Disclaimer } from '@/components/Notices';
import { Screen } from '@/components/Screen';
import { useI18n } from '@/hooks/AppStore';

export default function PrivacyScreen() {
  const { t } = useI18n();
  return (
    <Screen title={t('privacyPolicy')} back>
      <GlowCard accent="primary">
        <AppText size={15} tone="secondary">
          {t('privacyBody')}
        </AppText>
      </GlowCard>
      <Disclaimer />
    </Screen>
  );
}
