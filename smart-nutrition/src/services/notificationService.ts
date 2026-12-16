import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { ReminderSettings } from '@/storage/schema';

const CHANNEL_ID = 'water-reminders';

/** Hours (0–23) at which reminders fire, from `fromHour` to `toHour` inclusive. */
export function reminderHours(s: Pick<ReminderSettings, 'fromHour' | 'toHour' | 'intervalHours'>): number[] {
  const out: number[] = [];
  const step = Math.max(1, Math.round(s.intervalHours));
  if (s.fromHour > s.toHour) return out;
  for (let h = s.fromHour; h <= s.toHour && h <= 23; h += step) out.push(h);
  return out;
}

let handlerSet = false;
function ensureHandler() {
  if (handlerSet) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  handlerSet = true;
}

/** Ask for permission only when the user turns reminders on. */
export async function requestReminderPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

export async function cancelWaterReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/** Re-schedule local daily reminders. Fully offline; no push token is ever requested. */
export async function scheduleWaterReminders(s: ReminderSettings, text: { title: string; body: string }): Promise<number> {
  if (Platform.OS === 'web') return 0;
  ensureHandler();
  await cancelWaterReminders();
  if (!s.enabled) return 0;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Water reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const hours = reminderHours(s);
  for (const hour of hours) {
    await Notifications.scheduleNotificationAsync({
      content: { title: text.title, body: text.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId: CHANNEL_ID },
    });
  }
  return hours.length;
}
