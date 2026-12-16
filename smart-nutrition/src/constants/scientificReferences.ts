/**
 * Scientific references used by the engine. Citations, DOIs and URLs are listed as published;
 * nothing here invents a coefficient. Items marked `appDefault` are choices made by this app.
 */
export interface Bilingual {
  ar: string;
  en: string;
}

export interface ScientificReference {
  id: string;
  name: Bilingual;
  formula?: string;
  variables?: Bilingual;
  units?: Bilingual;
  citation: string;
  year: string;
  doi?: string;
  url?: string;
  limitations: Bilingual;
}

export const SCIENTIFIC_REFERENCES: ScientificReference[] = [
  {
    id: 'mifflin',
    name: { ar: 'معادلة Mifflin–St Jeor (الافتراضية)', en: 'Mifflin–St Jeor equation (default)' },
    formula: 'RMR = 10·W + 6.25·H − 5·A + 5 (male) | − 161 (female)',
    variables: { ar: 'W الوزن، H الطول، A العمر', en: 'W weight, H height, A age' },
    units: { ar: 'كجم، سم، سنة ← سعرة/يوم', en: 'kg, cm, years → kcal/day' },
    citation:
      'Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241–247.',
    year: '1990',
    doi: '10.1093/ajcn/51.2.241',
    url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
    limitations: {
      ar: 'طُورت على بالغين أصحاء (19–78 سنة). تقدير لمعدل الطاقة أثناء الراحة وليست قياسًا مباشرًا.',
      en: 'Derived from healthy adults (19–78 y). An estimate of resting energy expenditure, not a measurement.',
    },
  },
  {
    id: 'harrisBenedict',
    name: { ar: 'معادلة Harris–Benedict المعدلة', en: 'Revised Harris–Benedict equation' },
    formula:
      'Male: 88.362 + 13.397·W + 4.799·H − 5.677·A | Female: 447.593 + 9.247·W + 3.098·H − 4.330·A',
    variables: { ar: 'W الوزن، H الطول، A العمر', en: 'W weight, H height, A age' },
    units: { ar: 'كجم، سم، سنة ← سعرة/يوم', en: 'kg, cm, years → kcal/day' },
    citation:
      'Roza AM, Shizgal HM. The Harris Benedict equation reevaluated: resting energy requirements and the body cell mass. Am J Clin Nutr. 1984;40(1):168–182.',
    year: '1984',
    doi: '10.1093/ajcn/40.1.168',
    url: 'https://doi.org/10.1093/ajcn/40.1.168',
    limitations: {
      ar: 'تُعرض للمقارنة في الوضع المتقدم فقط.',
      en: 'Shown for comparison in advanced mode only.',
    },
  },
  {
    id: 'cunningham',
    name: { ar: 'معادلة Cunningham', en: 'Cunningham equation' },
    formula: 'FFM = W × (1 − BF%/100);  RMR = 500 + 22 × FFM',
    variables: { ar: 'FFM الكتلة الخالية من الدهون', en: 'FFM fat-free mass' },
    units: { ar: 'كجم ← سعرة/يوم', en: 'kg → kcal/day' },
    citation:
      'Cunningham JJ. A reanalysis of the factors influencing basal metabolic rate in normal adults. Am J Clin Nutr. 1980;33(11):2372–2374.',
    year: '1980',
    doi: '10.1093/ajcn/33.11.2372',
    url: 'https://doi.org/10.1093/ajcn/33.11.2372',
    limitations: {
      ar: 'تُستخدم فقط عند إدخال نسبة دهون مقاسة وموثوقة. لا تُستنتج نسبة الدهون من BMI.',
      en: 'Used only with a measured, reliable body-fat percentage. Body fat is never inferred from BMI.',
    },
  },
  {
    id: 'pontzer',
    name: { ar: 'استهلاك الطاقة عبر مراحل العمر', en: 'Energy expenditure across the life course' },
    citation:
      'Pontzer H, Yamada Y, Sagayama H, et al. Daily energy expenditure through the human life course. Science. 2021;373(6556):808–812.',
    year: '2021',
    doi: '10.1126/science.abe5017',
    url: 'https://pubmed.ncbi.nlm.nih.gov/34385400/',
    limitations: {
      ar: 'وجدت الدراسة أن الإنفاق المعدل حسب حجم الجسم ثابت نسبيًا بين نحو 20 و60 سنة ثم ينخفض بعد ذلك. تُستخدم للشرح فقط ولا تضيف معاملات للحساب.',
      en: 'Found size-adjusted expenditure relatively stable from ~20 to ~60 y, declining afterwards. Used for explanation only; adds no coefficients.',
    },
  },
  {
    id: 'driMacro',
    name: { ar: 'المتناول المرجعي: الطاقة والمغذيات الكبرى والألياف', en: 'DRIs: energy, macronutrients and fiber' },
    formula: 'AMDR: Protein 10–35%, Fat 20–35%, Carbohydrate 45–65%; Carb RDA 130 g; Protein RDA 0.8 g/kg; Fiber 14 g/1000 kcal',
    citation:
      'Institute of Medicine. Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids. Washington, DC: The National Academies Press; 2005.',
    year: '2005',
    doi: '10.17226/10490',
    url: 'https://nap.nationalacademies.org/catalog/10490',
    limitations: {
      ar: 'قيم مرجعية لمجموعات سكانية من الأصحاء، وليست وصفة شخصية.',
      en: 'Population reference values for healthy people, not a personal prescription.',
    },
  },
  {
    id: 'eer2023',
    name: { ar: 'المتناول المرجعي للطاقة 2023 (EER)', en: 'Dietary Reference Intakes for Energy 2023 (EER)' },
    citation:
      'National Academies of Sciences, Engineering, and Medicine. Dietary Reference Intakes for Energy. Washington, DC: The National Academies Press; 2023.',
    year: '2023',
    doi: '10.17226/26818',
    url: 'https://nap.nationalacademies.org/catalog/26818',
    limitations: {
      ar: 'مرجع للتوثيق فقط في هذا الإصدار؛ معادلات EER غير مفعلة في الحسابات الافتراضية.',
      en: 'Documentation only in this version; EER equations are not used in the default calculations.',
    },
  },
  {
    id: 'issnProtein',
    name: { ar: 'البروتين والتمارين (ISSN)', en: 'Protein and exercise (ISSN)' },
    formula: '1.4–2.0 g/kg/day',
    citation:
      'Jäger R, Kerksick CM, Campbell BI, et al. International Society of Sports Nutrition Position Stand: protein and exercise. J Int Soc Sports Nutr. 2017;14:20.',
    year: '2017',
    doi: '10.1186/s12970-017-0177-8',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28642676/',
    limitations: {
      ar: 'للأشخاص الذين يمارسون التمارين بانتظام.',
      en: 'For people who exercise regularly.',
    },
  },
  {
    id: 'protAge',
    name: { ar: 'البروتين لكبار السن (PROT-AGE)', en: 'Protein in older people (PROT-AGE)' },
    formula: '1.0–1.2 g/kg/day (≥65 y, healthy)',
    citation:
      'Bauer J, Biolo G, Cederholm T, et al. Evidence-based recommendations for optimal dietary protein intake in older people: a position paper from the PROT-AGE Study Group. J Am Med Dir Assoc. 2013;14(8):542–559.',
    year: '2013',
    doi: '10.1016/j.jamda.2013.05.021',
    url: 'https://doi.org/10.1016/j.jamda.2013.05.021',
    limitations: {
      ar: 'لا ينطبق تلقائيًا على مرضى الكلى.',
      en: 'Does not apply automatically to people with kidney disease.',
    },
  },
  {
    id: 'espenGeriatrics',
    name: { ar: 'إرشادات ESPEN للتغذية والترطيب لكبار السن', en: 'ESPEN guideline: nutrition and hydration in geriatrics' },
    citation:
      'Volkert D, Beck AM, Cederholm T, et al. ESPEN practical guideline: Clinical nutrition and hydration in geriatrics. Clin Nutr. 2022;41(4):958–989.',
    year: '2022',
    doi: '10.1016/j.clnu.2022.01.024',
    url: 'https://doi.org/10.1016/j.clnu.2022.01.024',
    limitations: {
      ar: 'إرشادات سريرية؛ يُستخدم هنا للتوعية فقط.',
      en: 'Clinical guideline; used here for education only.',
    },
  },
  {
    id: 'driWater',
    name: { ar: 'المتناول المرجعي للمياه', en: 'DRIs for water' },
    formula: 'Male: 3.7 L total (≈3.0 L beverages) | Female: 2.7 L total (≈2.2 L beverages)',
    citation:
      'Institute of Medicine. Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate. Washington, DC: The National Academies Press; 2005.',
    year: '2005',
    doi: '10.17226/10925',
    url: 'https://nap.nationalacademies.org/catalog/10925',
    limitations: {
      ar: 'كمية كافية (AI) للأصحاء؛ تتغير مع الطقس والنشاط والتعرق والحالة الصحية.',
      en: 'Adequate Intake for healthy people; needs vary with climate, activity, sweating and health.',
    },
  },
  {
    id: 'tanaka',
    name: { ar: 'معادلة Tanaka لأقصى معدل قلب', en: 'Tanaka maximal heart rate' },
    formula: 'HRmax = 208 − 0.7 × Age',
    citation:
      'Tanaka H, Monahan KD, Seals DR. Age-predicted maximal heart rate revisited. J Am Coll Cardiol. 2001;37(1):153–156.',
    year: '2001',
    doi: '10.1016/S0735-1097(00)01054-8',
    url: 'https://doi.org/10.1016/S0735-1097(00)01054-8',
    limitations: {
      ar: 'تقدير سكاني بهامش خطأ فردي؛ قد لا يناسب مستخدمي أدوية مؤثرة على القلب.',
      en: 'Population estimate with individual error; may not suit people on heart-rate-affecting medication.',
    },
  },
  {
    id: 'ahaZones',
    name: { ar: 'نطاقات معدل القلب المستهدف (AHA)', en: 'Target heart rates (AHA)' },
    formula: 'Moderate 50–70% HRmax | Vigorous 70–85% HRmax',
    citation: 'American Heart Association. Target Heart Rates Chart.',
    year: '—',
    url: 'https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates',
    limitations: { ar: 'إرشادية عامة.', en: 'General guidance.' },
  },
  {
    id: 'cdcBmi',
    name: { ar: 'تصنيفات BMI للبالغين (CDC)', en: 'Adult BMI categories (CDC)' },
    formula: 'BMI = W / H²  (H in metres)',
    citation: 'Centers for Disease Control and Prevention. Adult BMI Categories.',
    year: '—',
    url: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html',
    limitations: {
      ar: 'مؤشر فحص أولي لا يقيس الدهون مباشرة؛ محدود لدى الرياضيين وكبار السن.',
      en: 'A screening measure that does not measure fat directly; limited in athletes and older adults.',
    },
  },
  {
    id: 'niddk',
    name: { ar: 'مخطط وزن الجسم (NIDDK)', en: 'Body Weight Planner (NIDDK)' },
    citation: 'National Institute of Diabetes and Digestive and Kidney Diseases. Body Weight Planner.',
    year: '—',
    url: 'https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner',
    limitations: {
      ar: 'التطبيق لا يتنبأ بموعد الوصول للوزن المستهدف؛ تغير الوزن ليس خطيًا.',
      en: 'The app does not predict when a target weight is reached; weight change is not linear.',
    },
  },
  {
    id: 'whoActivity',
    name: { ar: 'إرشادات منظمة الصحة العالمية للنشاط البدني 2020', en: 'WHO guidelines on physical activity 2020' },
    formula: '150–300 min moderate or 75–150 min vigorous aerobic activity per week',
    citation: 'World Health Organization. WHO guidelines on physical activity and sedentary behaviour. Geneva: WHO; 2020.',
    year: '2020',
    url: 'https://www.who.int/publications/i/item/9789240015128',
    limitations: {
      ar: 'تُستخدم لتفسير اقتراح مستوى النشاط فقط.',
      en: 'Used only to explain the activity-level suggestion.',
    },
  },
  {
    id: 'compendium',
    name: { ar: 'موسوعة الأنشطة البدنية للبالغين 2024', en: '2024 Adult Compendium of Physical Activities' },
    citation: 'Herrmann SD, Willis EA, Ainsworth BE, et al. 2024 Adult Compendium of Physical Activities.',
    year: '2024',
    url: 'https://pacompendium.com/',
    limitations: {
      ar: 'مرجع لتعريف شدة الأنشطة؛ لا تُضاف سعرات تمارين إلى TDEE.',
      en: 'Reference for activity intensity; no exercise calories are added to TDEE.',
    },
  },
  {
    id: 'whoSatFat',
    name: { ar: 'إرشادات منظمة الصحة العالمية للدهون المشبعة 2023', en: 'WHO guideline on saturated fatty acid intake 2023' },
    formula: 'Saturated fat < 10% of total energy',
    citation:
      'World Health Organization. Saturated fatty acid and trans-fatty acid intake for adults and children: WHO guideline. Geneva: WHO; 2023.',
    year: '2023',
    url: 'https://www.who.int/publications/i/item/9789240073630',
    limitations: { ar: 'هدف سكاني عام.', en: 'Population-level target.' },
  },
];

/** Defaults chosen by the app (not attributed to any organisation). */
export const APP_DEFAULTS_NOTE: Bilingual = {
  ar: 'معاملات النشاط (1.2–1.9)، ونسب الأهداف (0.85 / 1.0 / 1.10)، والتوزيع الافتراضي للمغذيات (25/30/45%)، وقواعد اقتراح مستوى النشاط هي إعدادات افتراضية للتطبيق وتقديرات شائعة، وليست منسوبة إلى منظمة أو دراسة بعينها.',
  en: 'Activity factors (1.2–1.9), goal factors (0.85 / 1.0 / 1.10), the default macro split (25/30/45%) and the activity-suggestion rules are app defaults and common estimates, not attributed to any specific organisation or study.',
};
