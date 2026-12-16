import { computeNutritionPlan } from '@/calculations';
import { en } from '@/localization/en';
import { ar } from '@/localization/ar';
import { buildReportHtml, buildShareText } from '@/services/report';
import { baseInput } from '../helpers';

const out = computeNutritionPlan(baseInput());
if (!out.ok) throw new Error('engine');
const r = out.result;

describe('PDF / print HTML', () => {
  test('Arabic report is RTL, Arabic labels, disclaimer, no network resources', () => {
    const html = buildReportHtml(r, { language: 'ar', numerals: 'western', name: 'أحمد', date: new Date(2026, 11, 16) });
    expect(html).toContain('<html lang="ar" dir="rtl">');
    expect(html).toContain('السعرات المستهدفة');
    expect(html).toContain('2,788');
    expect(html).toContain(ar.disclaimer);
    expect(html).toContain('أحمد');
    expect(html).not.toMatch(/https?:\/\//);
  });
  test('English report is LTR', () => {
    const html = buildReportHtml(r, { language: 'en', numerals: 'western' });
    expect(html).toContain('<html lang="en" dir="ltr">');
    expect(html).toContain('Target calories');
  });
  test('Arabic-Indic numerals', () => {
    expect(buildReportHtml(r, { language: 'ar', numerals: 'arabic' })).toContain('٢٬٧٨٨');
  });
  test('HTML is escaped', () => {
    expect(buildReportHtml(r, { language: 'en', numerals: 'western', name: '<script>x</script>' })).not.toContain('<script>x');
  });
});

describe('share text', () => {
  test('contains key results and the disclaimer', () => {
    const txt = buildShareText(r, { language: 'en', numerals: 'western' });
    expect(txt).toContain('Resting metabolic rate (RMR): 1,798.8 kcal / day');
    expect(txt).toContain('Protein: 174.3 g (25.0%)');
    expect(txt).toContain(en.disclaimer);
  });
  test('kidney disease hides personalised protein', () => {
    const k = computeNutritionPlan(baseInput({ medicalConditions: ['kidneyDisease'] }));
    if (!k.ok) throw new Error();
    expect(buildShareText(k.result, { language: 'en', numerals: 'western' })).toContain(`Protein: ${en.notPersonalisedProtein}`);
  });
});

describe('localization', () => {
  test('Arabic and English have identical key sets', () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
  });
  test('no empty strings', () => {
    for (const [k, v] of Object.entries(ar)) expect([k, v.trim().length > 0]).toEqual([k, true]);
  });
  test('the required Arabic disclaimer text is exact', () => {
    expect(ar.disclaimer).toBe(
      'النتائج المعروضة تقديرية وتعتمد على معادلات ومراجع علمية عامة، ولا تعد بديلًا عن التقييم الطبي أو استشارة أخصائي التغذية.',
    );
  });
});
