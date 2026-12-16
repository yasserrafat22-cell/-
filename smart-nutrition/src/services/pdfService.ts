import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { NutritionResult } from '@/types';
import { buildReportHtml, type ReportContext } from './report';

/** Render the report to a PDF file (on device, offline) and open the share sheet. */
export async function exportPdf(r: NutritionResult, ctx: ReportContext): Promise<string> {
  const { uri } = await Print.printToFileAsync({ html: buildReportHtml(r, ctx) });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Smart Nutrition PDF' });
  }
  return uri;
}

export async function printReport(r: NutritionResult, ctx: ReportContext): Promise<void> {
  await Print.printAsync({ html: buildReportHtml(r, ctx) });
}
