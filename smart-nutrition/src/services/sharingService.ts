import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import type { NutritionResult } from '@/types';
import { buildShareText, type ReportContext } from './report';

export async function shareResultsAsText(r: NutritionResult, ctx: ReportContext): Promise<void> {
  await Share.share({ message: buildShareText(r, ctx) });
}

export type CaptureTarget = Parameters<typeof captureRef>[0];

/** Capture a view (e.g. the results card) as PNG and share it. */
export async function shareViewAsImage(ref: CaptureTarget): Promise<void> {
  const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' });
  }
}

export async function shareFile(uri: string, mimeType: string): Promise<void> {
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType });
}
