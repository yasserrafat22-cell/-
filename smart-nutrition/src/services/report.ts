import { translate, type TranslationKey } from '@/localization';
import type { Language } from '@/storage/schema';
import type { NutritionResult } from '@/types';
import { formatNumber, ltrIsolate, type NumeralSystem } from '@/utils/numbers';

export interface ReportContext {
  language: Language;
  numerals: NumeralSystem;
  name?: string;
  date?: Date;
}

function helpers(ctx: ReportContext) {
  const t = (k: TranslationKey, p?: Record<string, string | number>) => translate(ctx.language, k, p);
  const n = (v: number, d = 0) => formatNumber(v, { decimals: d, numerals: ctx.numerals });
  return { t, n };
}

/** Rows shared by the text and PDF reports. Values are rounded for display only. */
export function reportRows(r: NutritionResult, ctx: ReportContext): [string, string][] {
  const { t, n } = helpers(ctx);
  const goalKey = { lose: 'goalLose', maintain: 'goalMaintain', gain: 'goalGain' } as const;
  const rows: [string, string][] = [
    [t('ageMode'), `${n(r.input.ageYears)} ${t('years')}`],
    [t('sexForEquations'), t(r.input.sex)],
    [t('weight'), `${n(r.input.weightKg, 1)} ${t('kg')}`],
    [t('height'), `${n(r.input.heightCm, 1)} ${t('cm')}`],
    [t('physicalActivity'), `${t(`lvl_${r.activity.level}`)} (${n(r.activity.factor, 3)})`],
    [t('goal'), t(goalKey[r.goal.applied])],
    [t('rmrLabel'), `${n(r.rmr.selected, 1)} ${t('kcalPerDay')}`],
    [t('tdeeLabel'), `${n(r.tdee, 1)} ${t('kcalPerDay')}`],
    [t('targetCalories'), `${n(r.goal.targetCalories)} ${t('kcalPerDay')}`],
  ];
  if (r.macros.protein.personalised) {
    rows.push([t('protein'), `${n(r.macros.protein.grams, 1)} ${t('g')} (${n(r.macros.protein.pct, 1)}%)`]);
  } else {
    rows.push([t('protein'), t('notPersonalisedProtein')]);
  }
  rows.push(
    [t('fat'), `${n(r.macros.fat.grams, 1)} ${t('g')} (${n(r.macros.fat.pct, 1)}%)`],
    [t('carbs'), `${n(r.macros.carbohydrates.grams, 1)} ${t('g')} (${n(r.macros.carbohydrates.pct, 1)}%)`],
    [`${t('fiber')} — ${t('byEnergy')}`, `${n(r.fiber.byEnergyGrams, 1)} ${t('g')}`],
    [`${t('fiber')} — ${t('ageReference')}`, `${n(r.fiber.referenceGrams)} ${t('g')}`],
  );
  if (r.hydration.personalised) {
    rows.push(
      [t('totalWater'), `${n(r.hydration.totalWaterL, 1)} ${t('L')}`],
      [t('beverageWater'), `${n(r.hydration.beverageL, 1)} ${t('L')}`],
    );
  } else {
    rows.push([t('water'), t('notPersonalisedWater')]);
  }
  rows.push(
    [t('bmi'), `${n(r.bmi.value, 1)} — ${t(`bmi_${r.bmi.category}`)}`],
    [t('referenceWeight'), `${ltrIsolate(`${n(r.referenceWeight.min, 1)}–${n(r.referenceWeight.max, 1)}`)} ${t('kg')}`],
    [t('maxHr'), `${n(r.heartRate.max)} ${t('bpm')}`],
    [t('engineVersion'), r.engineVersion],
  );
  return rows;
}

export function buildShareText(r: NutritionResult, ctx: ReportContext): string {
  const { t } = helpers(ctx);
  const lines = [`${t('appName')} — ${t('dashboardTitle')}`];
  if (ctx.name) lines.push(ctx.name);
  lines.push('');
  for (const [k, v] of reportRows(r, ctx)) lines.push(`• ${k}: ${v}`);
  lines.push('', t('disclaimer'));
  return lines.join('\n');
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Self-contained HTML (no network fonts) for PDF export and printing. Arabic uses dir="rtl". */
export function buildReportHtml(r: NutritionResult, ctx: ReportContext): string {
  const { t } = helpers(ctx);
  const isAr = ctx.language === 'ar';
  const date = (ctx.date ?? new Date()).toLocaleDateString(isAr ? 'ar' : 'en');
  const rows = reportRows(r, ctx)
    .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`)
    .join('');
  const warnings = r.warnings.map((w) => `<li>${esc(t(`w_${w.code}` as TranslationKey))}</li>`).join('');
  return `<!DOCTYPE html>
<html lang="${isAr ? 'ar' : 'en'}" dir="${isAr ? 'rtl' : 'ltr'}">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(t('appName'))}</title>
<style>
  body { font-family: 'Cairo', 'Tajawal', 'Geeza Pro', 'Noto Naskh Arabic', 'Segoe UI', Tahoma, Arial, sans-serif; color: #0B1A2E; margin: 28px; }
  header { background: linear-gradient(135deg, #071426, #10243D); color: #fff; border-radius: 16px; padding: 18px 22px; }
  h1 { margin: 0 0 4px; font-size: 22px; }
  .sub { color: #A5B4CC; font-size: 13px; }
  .hero { margin: 18px 0; padding: 16px; border-radius: 14px; border: 2px solid #FF8A00; text-align: center; }
  .hero .v { font-size: 38px; font-weight: 800; color: #E05A00; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { padding: 9px 10px; border-bottom: 1px solid #DCE5F0; font-size: 14px; text-align: ${isAr ? 'right' : 'left'}; }
  th { color: #44566F; font-weight: 600; width: 55%; }
  td { font-weight: 700; }
  h2 { font-size: 16px; margin-top: 22px; }
  ul { font-size: 13px; color: #44566F; }
  .disc { margin-top: 22px; padding: 12px; border-radius: 12px; background: #F1ECFF; font-size: 12px; color: #4A3A78; }
</style></head>
<body>
<header><h1>${esc(t('appName'))} — ${esc(t('dashboardTitle'))}</h1>
<div class="sub">${ctx.name ? `${esc(ctx.name)} · ` : ''}${esc(date)}</div></header>
<div class="hero"><div>${esc(t('targetCalories'))}</div><div class="v">${esc(formatNumber(r.goal.targetCalories, { numerals: ctx.numerals }))}</div><div>${esc(t('kcalPerDay'))}</div></div>
<table>${rows}</table>
${warnings ? `<h2>${esc(t('notes'))}</h2><ul>${warnings}</ul>` : ''}
<div class="disc">${esc(t('disclaimer'))}</div>
</body></html>`;
}
