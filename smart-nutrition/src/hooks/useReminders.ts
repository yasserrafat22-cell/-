import { useState } from 'react';
import { requestReminderPermission, scheduleWaterReminders } from '@/services/notificationService';
import type { ReminderSettings } from '@/storage/schema';
import { useAppStore, useI18n } from './AppStore';

/** Enable/disable/re-schedule local water reminders. Permission is requested only when enabling. */
export function useReminders() {
  const { state, update } = useAppStore();
  const { t } = useI18n();
  const [message, setMessage] = useState<string | null>(null);

  const apply = async (input: ReminderSettings) => {
    setMessage(null);
    let next = input;
    if (next.enabled) {
      const ok = await requestReminderPermission().catch(() => false);
      if (!ok) {
        setMessage(t('remindersDenied'));
        next = { ...next, enabled: false };
      }
    }
    update((s) => ({ ...s, settings: { ...s.settings, reminders: next } }));
    try {
      await scheduleWaterReminders(next, { title: t('reminderTitle'), body: t('reminderBody') });
    } catch {
      setMessage(t('remindersUnavailable'));
    }
  };

  return { reminders: state.settings.reminders, apply, message };
}
