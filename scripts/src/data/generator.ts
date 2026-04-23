import { COUNTRIES, COUNTRY_BY_CODE } from "./countries.js";
import { TOP_UNIVERSITIES } from "./universities.js";

export interface Opp {
  id: string;
  type: "scholarship" | "migration";
  title: string;
  titleAr: string;
  organization?: string;
  organizationAr?: string;
  country: string;
  countryAr: string;
  countryCode: string;
  summary: string;
  summaryAr: string;
  description: string;
  descriptionAr: string;
  fundingType: string;
  deadline: string;
  degreeLevel: string;
  field: string;
  fieldAr: string;
  duration: string;
  language: string;
  imageUrl?: string;
  tags: string[];
  featured?: boolean;
  difficulty: "low" | "medium" | "high";
  eligibility: string[];
  eligibilityAr: string[];
  benefits: string[];
  benefitsAr: string[];
  requiredDocuments: string[];
  applicationSteps: string[];
  applicationStepsAr: string[];
  officialUrl: string;
  applicantsCount: number;
  acceptanceRate: number;
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Deterministic pseudo-random based on string id (so deadlines/applicant counts stay stable across seeds).
function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}
function deadlineFor(seed: number): string {
  // Rolling deadlines spread over the next 12 months.
  const base = new Date();
  base.setUTCDate(1);
  const monthOffset = (seed % 12) + 1;
  base.setUTCMonth(base.getUTCMonth() + monthOffset);
  base.setUTCDate(((seed >> 3) % 27) + 1);
  return base.toISOString().slice(0, 10);
}

const FIELDS: Array<[string, string, string[]]> = [
  ["Engineering & Technology", "الهندسة والتكنولوجيا", ["engineering", "technology"]],
  ["Computer Science & AI", "علوم الحاسوب والذكاء الاصطناعي", ["cs", "ai", "tech"]],
  ["Medicine & Health Sciences", "الطب والعلوم الصحية", ["medicine", "health"]],
  ["Business & Management", "إدارة الأعمال", ["business", "mba"]],
  ["Natural Sciences", "العلوم الطبيعية", ["science"]],
  ["Social Sciences", "العلوم الاجتماعية", ["social"]],
  ["Humanities & Arts", "العلوم الإنسانية والفنون", ["arts", "humanities"]],
  ["Law & Public Policy", "القانون والسياسات العامة", ["law", "policy"]],
  ["Environment & Sustainability", "البيئة والاستدامة", ["environment"]],
  ["Education & Teaching", "التعليم والتدريس", ["education"]],
  ["Agriculture & Food Sciences", "الزراعة وعلوم الأغذية", ["agriculture"]],
  ["Architecture & Design", "العمارة والتصميم", ["architecture", "design"]],
];

function fieldByIndex(i: number): { en: string; ar: string; tags: string[] } {
  const [en, ar, tags] = FIELDS[i % FIELDS.length];
  return { en, ar, tags };
}

const LANG_BY_COUNTRY: Record<string, string> = {
  US: "English", GB: "English", IE: "English", AU: "English", NZ: "English", CA: "English/French",
  DE: "German/English", AT: "German", CH: "German/French/Italian/English",
  FR: "French/English", BE: "French/Dutch/English", LU: "French/German/English",
  NL: "English/Dutch", SE: "English/Swedish", NO: "English/Norwegian", DK: "English/Danish", FI: "English/Finnish", IS: "English/Icelandic",
  IT: "Italian/English", ES: "Spanish/English", PT: "Portuguese/English",
  JP: "Japanese/English", KR: "Korean/English", CN: "Chinese/English", TW: "Chinese/English", HK: "English/Chinese",
  SG: "English", MY: "English/Malay", TH: "English/Thai", VN: "English/Vietnamese", PH: "English",
  IN: "English", BD: "English", PK: "English", LK: "English",
  AE: "English/Arabic", SA: "Arabic/English", QA: "English/Arabic", KW: "Arabic/English", OM: "Arabic/English", BH: "Arabic/English",
  EG: "Arabic/English", JO: "Arabic/English", LB: "Arabic/English/French", MA: "French/Arabic", TN: "French/Arabic", DZ: "French/Arabic",
  TR: "Turkish/English",
  RU: "Russian/English", UA: "Ukrainian/English", PL: "Polish/English", CZ: "Czech/English", HU: "Hungarian/English",
  GR: "Greek/English", RO: "Romanian/English", BG: "Bulgarian/English", RS: "Serbian/English", HR: "Croatian/English",
  ZA: "English", KE: "English", NG: "English", GH: "English", ET: "English/Amharic",
  BR: "Portuguese/English", AR: "Spanish/English", CL: "Spanish/English", MX: "Spanish/English", CO: "Spanish",
};
function langOf(code: string): string {
  return LANG_BY_COUNTRY[code] ?? "Local language/English";
}

// ===== CURATED, REAL OPPORTUNITIES =====
// These are well-known, real flagship programs that we maintain by hand.
const CURATED: Opp[] = [
  {
    id: "fulbright-foreign-student",
    type: "scholarship",
    title: "Fulbright Foreign Student Program",
    titleAr: "برنامج فولبرايت للطلاب الأجانب",
    organization: "U.S. Department of State",
    organizationAr: "وزارة الخارجية الأمريكية",
    country: "United States", countryAr: "الولايات المتحدة", countryCode: "US",
    summary: "Flagship US graduate scholarship covering tuition, stipend, and travel for international students.",
    summaryAr: "منحة الدراسات العليا الأمريكية الرائدة تغطي الرسوم والمعيشة والسفر للطلاب الدوليين.",
    description: "The Fulbright Foreign Student Program enables graduate students, young professionals and artists from abroad to study and conduct research in the United States. The program operates in over 160 countries.",
    descriptionAr: "يتيح برنامج فولبرايت للطلاب الأجانب لطلاب الدراسات العليا والمهنيين الشباب والفنانين من الخارج الدراسة وإجراء البحوث في الولايات المتحدة. يعمل البرنامج في أكثر من 160 دولة.",
    fundingType: "full", deadline: deadlineFor(101), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "1-3 years", language: "English",
    tags: ["fulbright", "usa", "graduate"], featured: true, difficulty: "high",
    eligibility: ["Bachelor's degree", "Strong academic record", "English proficiency (TOEFL/IELTS)", "Citizen of an eligible country"],
    eligibilityAr: ["درجة البكالوريوس", "سجل أكاديمي قوي", "إتقان الإنجليزية (TOEFL/IELTS)", "مواطن في دولة مؤهلة"],
    benefits: ["Full tuition", "Monthly stipend", "Round-trip airfare", "Health insurance", "Pre-departure orientation"],
    benefitsAr: ["تغطية كاملة للرسوم", "راتب شهري", "تذكرة طيران ذهابًا وإيابًا", "تأمين صحي", "توجيه قبل السفر"],
    requiredDocuments: ["Transcripts", "CV/Resume", "Statement of Purpose", "3 Recommendation Letters", "TOEFL/IELTS"],
    applicationSteps: ["Contact your local Fulbright commission", "Submit online application", "Take required tests", "Interview", "Final selection"],
    applicationStepsAr: ["تواصل مع لجنة فولبرايت في بلدك", "قدّم الطلب الإلكتروني", "اجتز الاختبارات المطلوبة", "مقابلة", "الاختيار النهائي"],
    officialUrl: "https://foreign.fulbrightonline.org/",
    applicantsCount: 12000, acceptanceRate: 8,
  },
  {
    id: "chevening-scholarship",
    type: "scholarship",
    title: "Chevening Scholarship",
    titleAr: "منحة تشيفنينغ",
    organization: "UK Government", organizationAr: "الحكومة البريطانية",
    country: "United Kingdom", countryAr: "المملكة المتحدة", countryCode: "GB",
    summary: "UK government's global scholarship for one-year master's at any UK university.",
    summaryAr: "منحة الحكومة البريطانية العالمية لدراسة الماجستير لمدة عام في أي جامعة بريطانية.",
    description: "Chevening Scholarships are awarded to outstanding emerging leaders to pursue a one-year master's degree at any UK university.",
    descriptionAr: "تُمنح منحة تشيفنينغ للقادة الناشئين المتميزين لمتابعة درجة الماجستير لمدة عام في أي جامعة بريطانية.",
    fundingType: "full", deadline: deadlineFor(102), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "1 year", language: "English",
    tags: ["chevening", "uk", "leadership"], featured: true, difficulty: "high",
    eligibility: ["Citizen of an eligible country", "2+ years work experience", "Bachelor's degree (2:1 or equivalent)", "Return to home country for 2 years"],
    eligibilityAr: ["مواطن في دولة مؤهلة", "خبرة عمل سنتين+", "بكالوريوس (2:1 أو ما يعادلها)", "العودة لبلدك لمدة سنتين"],
    benefits: ["Tuition", "Living stipend", "Travel costs", "Visa fees", "Networking events"],
    benefitsAr: ["الرسوم الدراسية", "بدل معيشة", "تكاليف السفر", "رسوم التأشيرة", "فعاليات تشبيك"],
    requiredDocuments: ["University offers", "References", "Essays", "Passport"],
    applicationSteps: ["Register on Chevening website", "Complete 4 essays", "Apply to 3 UK courses", "Interview", "Submit final documents"],
    applicationStepsAr: ["سجّل على موقع تشيفنينغ", "أكمل 4 مقالات", "تقدّم لـ3 برامج بريطانية", "مقابلة", "أرسل الوثائق النهائية"],
    officialUrl: "https://www.chevening.org/",
    applicantsCount: 65000, acceptanceRate: 2,
  },
  {
    id: "daad-scholarship",
    type: "scholarship",
    title: "DAAD Scholarship",
    titleAr: "منحة DAAD الألمانية",
    organization: "DAAD", organizationAr: "الهيئة الألمانية للتبادل الأكاديمي",
    country: "Germany", countryAr: "ألمانيا", countryCode: "DE",
    summary: "Germany's leading scholarship for international students at all levels.",
    summaryAr: "المنحة الألمانية الرائدة للطلاب الدوليين في جميع المراحل.",
    description: "DAAD (Deutscher Akademischer Austauschdienst) offers hundreds of scholarship programs for international students wishing to study or research in Germany.",
    descriptionAr: "يقدم DAAD مئات برامج المنح الدراسية للطلاب الدوليين الراغبين في الدراسة أو البحث في ألمانيا.",
    fundingType: "full", deadline: deadlineFor(103), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "1-3 years", language: "German/English",
    tags: ["daad", "germany"], featured: true, difficulty: "medium",
    eligibility: ["Bachelor's degree", "Strong academic record", "Language proficiency"],
    eligibilityAr: ["بكالوريوس", "سجل أكاديمي قوي", "إتقان اللغة"],
    benefits: ["Monthly stipend €934+", "Health insurance", "Travel allowance", "Study/research costs"],
    benefitsAr: ["راتب شهري 934€+", "تأمين صحي", "بدل سفر", "تكاليف الدراسة/البحث"],
    requiredDocuments: ["CV", "Motivation letter", "Transcripts", "Language certificate", "Recommendations"],
    applicationSteps: ["Find suitable program on DAAD database", "Prepare documents", "Submit through portal", "Interview", "Selection"],
    applicationStepsAr: ["ابحث عن البرنامج المناسب في قاعدة DAAD", "حضّر الوثائق", "قدّم عبر البوابة", "مقابلة", "الاختيار"],
    officialUrl: "https://www.daad.de/en/",
    applicantsCount: 100000, acceptanceRate: 12,
  },
  {
    id: "erasmus-mundus",
    type: "scholarship",
    title: "Erasmus Mundus Joint Master Degrees",
    titleAr: "منحة إيراسموس موندوس للماجستير المشترك",
    organization: "European Commission", organizationAr: "المفوضية الأوروبية",
    country: "European Union", countryAr: "الاتحاد الأوروبي", countryCode: "BE",
    summary: "Prestigious EU joint master's at multiple European universities, fully funded.",
    summaryAr: "ماجستير مشترك مرموق في عدة جامعات أوروبية، ممول بالكامل.",
    description: "Erasmus Mundus Joint Masters are integrated international programs delivered by consortia of higher education institutions, with full scholarships for the best students worldwide.",
    descriptionAr: "ماجستير إيراسموس موندوس برامج دولية متكاملة تقدمها اتحادات من مؤسسات التعليم العالي، مع منح كاملة لأفضل الطلاب عالميًا.",
    fundingType: "full", deadline: deadlineFor(104), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "1-2 years", language: "English",
    tags: ["erasmus", "europe", "joint-degree"], featured: true, difficulty: "high",
    eligibility: ["Bachelor's degree", "English proficiency", "Open to all nationalities"],
    eligibilityAr: ["بكالوريوس", "إتقان الإنجليزية", "مفتوحة لجميع الجنسيات"],
    benefits: ["Tuition fees", "€1,400/month stipend", "Travel costs", "Insurance", "Study in 2-3 countries"],
    benefitsAr: ["الرسوم الدراسية", "1400€ شهريًا", "تكاليف السفر", "تأمين", "الدراسة في 2-3 دول"],
    requiredDocuments: ["Transcripts", "Motivation letter", "CV", "Recommendations", "English certificate"],
    applicationSteps: ["Browse program catalog", "Apply directly to consortium", "Interview", "Final selection"],
    applicationStepsAr: ["تصفّح كتالوج البرامج", "قدّم مباشرة للاتحاد", "مقابلة", "الاختيار النهائي"],
    officialUrl: "https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters",
    applicantsCount: 30000, acceptanceRate: 5,
  },
  {
    id: "mext-scholarship",
    type: "scholarship",
    title: "MEXT Japanese Government Scholarship",
    titleAr: "منحة الحكومة اليابانية MEXT",
    organization: "Japanese Government", organizationAr: "الحكومة اليابانية",
    country: "Japan", countryAr: "اليابان", countryCode: "JP",
    summary: "Fully funded Japanese government scholarship for undergraduate, master's, and PhD studies.",
    summaryAr: "منحة الحكومة اليابانية الممولة بالكامل لدراسة البكالوريوس والماجستير والدكتوراه.",
    description: "MEXT Scholarships fund international students to study at Japanese universities at all degree levels with full tuition, monthly allowance, and Japanese language preparation.",
    descriptionAr: "تموّل منح MEXT الطلاب الدوليين للدراسة في الجامعات اليابانية في جميع المراحل مع تغطية كاملة للرسوم وبدل شهري وإعداد لغوي.",
    fundingType: "full", deadline: deadlineFor(105), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "2-5 years", language: "Japanese/English",
    tags: ["mext", "japan", "government"], featured: true, difficulty: "high",
    eligibility: ["Under 35 years (research)", "Strong academic record", "Citizen of country with Japan diplomatic relations"],
    eligibilityAr: ["دون 35 عامًا (بحثي)", "سجل أكاديمي قوي", "مواطن دولة لها علاقات دبلوماسية مع اليابان"],
    benefits: ["Full tuition", "Monthly stipend ¥143,000-145,000", "Round-trip flights", "6-month language preparation"],
    benefitsAr: ["تغطية كاملة للرسوم", "بدل شهري ¥143,000-145,000", "تذاكر طيران", "إعداد لغوي 6 أشهر"],
    requiredDocuments: ["Application form", "Transcripts", "Recommendations", "Field of study/research plan", "Medical certificate"],
    applicationSteps: ["Apply via Japanese embassy", "Written exams", "Interview", "Document screening", "Final selection"],
    applicationStepsAr: ["قدّم عبر السفارة اليابانية", "اختبارات تحريرية", "مقابلة", "فحص الوثائق", "الاختيار النهائي"],
    officialUrl: "https://www.studyinjapan.go.jp/en/planning/scholarship/",
    applicantsCount: 40000, acceptanceRate: 6,
  },
  {
    id: "turkiye-burslari",
    type: "scholarship",
    title: "Türkiye Bursları Scholarship",
    titleAr: "منحة تركيا بورسلاري",
    organization: "Government of Türkiye", organizationAr: "حكومة تركيا",
    country: "Turkey", countryAr: "تركيا", countryCode: "TR",
    summary: "Comprehensive Turkish government scholarship covering tuition, accommodation, and stipend.",
    summaryAr: "منحة الحكومة التركية الشاملة تغطي الرسوم والسكن والمصروف.",
    description: "Türkiye Bursları is a state-funded competitive scholarship program awarded to outstanding international students for undergraduate, master's, PhD, and research programs.",
    descriptionAr: "منحة تركيا بورسلاري برنامج منح حكومي تنافسي يُمنح للطلاب الدوليين المتميزين للبكالوريوس والماجستير والدكتوراه والبحث.",
    fundingType: "full", deadline: deadlineFor(106), degreeLevel: "bachelor",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "4-6 years", language: "Turkish/English",
    tags: ["turkey", "government", "arabic-friendly"], featured: true, difficulty: "medium",
    eligibility: ["Non-Turkish citizen", "Age limits per level", "Strong academics", "Health"],
    eligibilityAr: ["غير حامل للجنسية التركية", "حدود عمرية لكل مرحلة", "أداء أكاديمي قوي", "لياقة صحية"],
    benefits: ["Full tuition", "Monthly stipend", "Accommodation", "Health insurance", "Turkish language course", "Flights"],
    benefitsAr: ["رسوم كاملة", "بدل شهري", "سكن", "تأمين صحي", "دورة لغة تركية", "تذاكر سفر"],
    requiredDocuments: ["Passport", "Transcripts", "Diploma", "Reference letters", "Personal statement"],
    applicationSteps: ["Online application", "Document review", "Interview", "Placement decision"],
    applicationStepsAr: ["التقديم الإلكتروني", "مراجعة الوثائق", "مقابلة", "قرار التنسيب"],
    officialUrl: "https://www.turkiyeburslari.gov.tr/",
    applicantsCount: 165000, acceptanceRate: 3,
  },
  {
    id: "vanier-canada-scholarship",
    type: "scholarship",
    title: "Vanier Canada Graduate Scholarships",
    titleAr: "منح فانييه الكندية للدراسات العليا",
    organization: "Government of Canada", organizationAr: "حكومة كندا",
    country: "Canada", countryAr: "كندا", countryCode: "CA",
    summary: "Prestigious Canadian doctoral scholarship worth $50,000/year for 3 years.",
    summaryAr: "منحة دكتوراه كندية مرموقة بقيمة 50,000$ سنويًا لمدة 3 سنوات.",
    description: "The Vanier CGS program supports world-class doctoral students at Canadian institutions in three areas: health, natural sciences/engineering, and social sciences/humanities.",
    descriptionAr: "يدعم برنامج فانييه طلاب الدكتوراه المتميزين في المؤسسات الكندية في ثلاثة مجالات: الصحة والعلوم الطبيعية/الهندسة والعلوم الاجتماعية/الإنسانية.",
    fundingType: "full", deadline: deadlineFor(107), degreeLevel: "phd",
    field: "Research", fieldAr: "البحث العلمي", duration: "3 years", language: "English/French",
    tags: ["canada", "doctoral", "research"], featured: true, difficulty: "high",
    eligibility: ["Pursuing first PhD", "Nominated by a Canadian institution", "High academic excellence"],
    eligibilityAr: ["دكتوراه أولى", "مرشّح من مؤسسة كندية", "تميّز أكاديمي عالٍ"],
    benefits: ["$50,000 per year for 3 years", "Networking with Vanier scholars"],
    benefitsAr: ["50,000$ سنويًا لمدة 3 سنوات", "تشبيك مع علماء فانييه"],
    requiredDocuments: ["Research proposal", "Leadership statement", "CCV", "Reference assessments"],
    applicationSteps: ["Contact Canadian institution", "Institution nominates", "National competition", "Selection"],
    applicationStepsAr: ["تواصل مع مؤسسة كندية", "ترشيح المؤسسة", "مسابقة وطنية", "الاختيار"],
    officialUrl: "https://vanier.gc.ca/",
    applicantsCount: 5000, acceptanceRate: 3,
  },
  {
    id: "eiffel-excellence",
    type: "scholarship",
    title: "Eiffel Excellence Scholarship",
    titleAr: "منحة إيفل للتميز",
    organization: "France Ministry of Europe & Foreign Affairs",
    organizationAr: "وزارة أوروبا والشؤون الخارجية الفرنسية",
    country: "France", countryAr: "فرنسا", countryCode: "FR",
    summary: "French government's flagship scholarship for top international master's and PhD students.",
    summaryAr: "منحة الحكومة الفرنسية الرائدة لأفضل طلاب الماجستير والدكتوراه الدوليين.",
    description: "The Eiffel Excellence Scholarship Program enables French institutions to attract top foreign students in master's and PhD programs in priority fields.",
    descriptionAr: "يتيح برنامج إيفل للتميز للمؤسسات الفرنسية استقطاب أفضل الطلاب الأجانب في برامج الماجستير والدكتوراه في المجالات ذات الأولوية.",
    fundingType: "partial", deadline: deadlineFor(108), degreeLevel: "masters",
    field: "Engineering, Sciences, Economics, Law, Political Science",
    fieldAr: "الهندسة والعلوم والاقتصاد والقانون والعلوم السياسية",
    duration: "12-36 months", language: "French/English",
    tags: ["france", "eiffel"], featured: true, difficulty: "high",
    eligibility: ["Non-French nationals", "Under 25 (master's) or 30 (PhD)", "Apply through French institution"],
    eligibilityAr: ["غير حاملي الجنسية الفرنسية", "تحت 25 (ماجستير) أو 30 (دكتوراه)", "التقديم عبر مؤسسة فرنسية"],
    benefits: ["Monthly allowance €1,181", "Return travel", "Health insurance", "Cultural activities"],
    benefitsAr: ["بدل شهري 1,181€", "تذاكر العودة", "تأمين صحي", "أنشطة ثقافية"],
    requiredDocuments: ["Application form", "Transcripts", "CV", "Motivation letter"],
    applicationSteps: ["Apply to French institution", "Institution submits to Campus France", "Selection by jury"],
    applicationStepsAr: ["تقدّم لمؤسسة فرنسية", "ترسل المؤسسة إلى كامبوس فرانس", "اختيار اللجنة"],
    officialUrl: "https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence",
    applicantsCount: 8000, acceptanceRate: 5,
  },
  {
    id: "australia-awards",
    type: "scholarship",
    title: "Australia Awards Scholarships",
    titleAr: "منح أستراليا للجوائز",
    organization: "Australian Government", organizationAr: "الحكومة الأسترالية",
    country: "Australia", countryAr: "أستراليا", countryCode: "AU",
    summary: "Long-term development scholarships for full-time undergraduate and postgraduate study in Australia.",
    summaryAr: "منح تنمية طويلة الأجل للدراسة بدوام كامل في البكالوريوس والدراسات العليا بأستراليا.",
    description: "Australia Awards Scholarships provide opportunities for people from developing countries to undertake full-time undergraduate or postgraduate study at participating Australian universities.",
    descriptionAr: "توفر منح أستراليا للجوائز فرصًا لأبناء الدول النامية لدراسة البكالوريوس أو الدراسات العليا بدوام كامل في الجامعات الأسترالية المشاركة.",
    fundingType: "full", deadline: deadlineFor(109), degreeLevel: "masters",
    field: "Development priorities", fieldAr: "أولويات التنمية", duration: "2-4 years", language: "English",
    tags: ["australia", "development"], featured: true, difficulty: "medium",
    eligibility: ["Citizen of an eligible country", "Minimum 2 years work experience", "English proficiency"],
    eligibilityAr: ["مواطن دولة مؤهلة", "خبرة عمل سنتين على الأقل", "إتقان الإنجليزية"],
    benefits: ["Full tuition", "Return airfare", "Establishment allowance", "Living expenses", "Health cover"],
    benefitsAr: ["رسوم كاملة", "تذاكر طيران", "بدل تأسيس", "نفقات معيشة", "تغطية صحية"],
    requiredDocuments: ["Application form", "Transcripts", "Work experience evidence", "References"],
    applicationSteps: ["Online application", "Document verification", "Selection", "Pre-departure briefing"],
    applicationStepsAr: ["التقديم الإلكتروني", "التحقق من الوثائق", "الاختيار", "إحاطة قبل السفر"],
    officialUrl: "https://www.dfat.gov.au/people-to-people/australia-awards/scholarships",
    applicantsCount: 20000, acceptanceRate: 5,
  },
  {
    id: "knight-hennessy",
    type: "scholarship",
    title: "Knight-Hennessy Scholars",
    titleAr: "برنامج علماء نايت-هينسي",
    organization: "Stanford University", organizationAr: "جامعة ستانفورد",
    country: "United States", countryAr: "الولايات المتحدة", countryCode: "US",
    summary: "Stanford's premier graduate fellowship — fully funded across all disciplines.",
    summaryAr: "زمالة الدراسات العليا الرائدة في ستانفورد — ممولة بالكامل في جميع التخصصات.",
    description: "Knight-Hennessy Scholars develops a community of future global leaders to address complex challenges through collaboration and innovation, with full funding for any Stanford graduate program.",
    descriptionAr: "يطوّر برنامج نايت-هينسي مجتمعًا من القادة العالميين المستقبليين لمعالجة التحديات المعقدة من خلال التعاون والابتكار، مع تمويل كامل لأي برنامج دراسات عليا في ستانفورد.",
    fundingType: "full", deadline: deadlineFor(110), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "1-3 years", language: "English",
    tags: ["stanford", "leadership", "fully-funded"], featured: true, difficulty: "high",
    eligibility: ["Bachelor's degree (last 7 years)", "Apply to Stanford graduate program", "Leadership track record"],
    eligibilityAr: ["بكالوريوس خلال آخر 7 سنوات", "التقدّم لبرنامج دراسات عليا في ستانفورد", "سجل قيادي"],
    benefits: ["Full tuition", "Living stipend", "Travel grant", "Leadership development"],
    benefitsAr: ["رسوم كاملة", "بدل معيشة", "منحة سفر", "تطوير قيادي"],
    requiredDocuments: ["Online application", "Essays", "Recommendations", "Stanford program application"],
    applicationSteps: ["Apply to Stanford", "Apply to Knight-Hennessy", "Interviews", "Final selection"],
    applicationStepsAr: ["تقدّم لستانفورد", "تقدّم لنايت-هينسي", "مقابلات", "الاختيار النهائي"],
    officialUrl: "https://knight-hennessy.stanford.edu/",
    applicantsCount: 7000, acceptanceRate: 1,
  },
  {
    id: "rhodes-scholarship",
    type: "scholarship",
    title: "Rhodes Scholarship",
    titleAr: "منحة رودس",
    organization: "Rhodes Trust", organizationAr: "صندوق رودس",
    country: "United Kingdom", countryAr: "المملكة المتحدة", countryCode: "GB",
    summary: "Most prestigious international postgraduate award for study at Oxford.",
    summaryAr: "أعرق جائزة دولية للدراسات العليا في جامعة أكسفورد.",
    description: "The Rhodes Scholarship is the oldest and most prestigious international scholarship program, fully funding postgraduate study at the University of Oxford.",
    descriptionAr: "منحة رودس هي أقدم وأعرق برنامج منح دولي، تموّل بالكامل الدراسات العليا في جامعة أكسفورد.",
    fundingType: "full", deadline: deadlineFor(111), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "2-3 years", language: "English",
    tags: ["rhodes", "oxford", "elite"], featured: true, difficulty: "high",
    eligibility: ["Age 18-24", "Outstanding intellect, character, leadership", "Citizen of eligible country"],
    eligibilityAr: ["العمر 18-24", "ذكاء وشخصية وقيادة متميزة", "مواطن دولة مؤهلة"],
    benefits: ["Full Oxford tuition", "College fees", "Annual stipend £18,180", "Travel costs"],
    benefitsAr: ["رسوم أكسفورد الكاملة", "رسوم الكلية", "راتب سنوي £18,180", "تكاليف السفر"],
    requiredDocuments: ["Personal statement", "CV", "Transcripts", "5-8 references", "Photo"],
    applicationSteps: ["Apply through national constituency", "Shortlist", "Interview", "Selection"],
    applicationStepsAr: ["تقدّم عبر مكتب بلدك", "قائمة قصيرة", "مقابلة", "الاختيار"],
    officialUrl: "https://www.rhodeshouse.ox.ac.uk/",
    applicantsCount: 12000, acceptanceRate: 0.8,
  },
  {
    id: "gates-cambridge",
    type: "scholarship",
    title: "Gates Cambridge Scholarship",
    titleAr: "منحة غيتس كامبريدج",
    organization: "Gates Cambridge Trust", organizationAr: "صندوق غيتس كامبريدج",
    country: "United Kingdom", countryAr: "المملكة المتحدة", countryCode: "GB",
    summary: "Full postgraduate scholarship at Cambridge for outstanding international applicants.",
    summaryAr: "منحة دراسات عليا كاملة في كامبريدج للمتقدمين الدوليين المتميزين.",
    description: "Gates Cambridge Scholarships are awarded to outstanding applicants from countries outside the UK to pursue full-time postgraduate study at the University of Cambridge.",
    descriptionAr: "تُمنح منح غيتس كامبريدج للمتقدمين المتميزين من خارج المملكة المتحدة لمتابعة الدراسات العليا بدوام كامل في جامعة كامبريدج.",
    fundingType: "full", deadline: deadlineFor(112), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "1-4 years", language: "English",
    tags: ["gates", "cambridge"], featured: true, difficulty: "high",
    eligibility: ["Non-UK citizen", "Apply to Cambridge", "Outstanding academic record"],
    eligibilityAr: ["غير حامل للجنسية البريطانية", "التقدّم لكامبريدج", "سجل أكاديمي متميز"],
    benefits: ["Full tuition", "Maintenance allowance £20,000", "Family allowance", "Travel costs"],
    benefitsAr: ["رسوم كاملة", "بدل معيشة £20,000", "بدل عائلة", "تكاليف السفر"],
    requiredDocuments: ["Cambridge application", "Personal statement", "Research proposal (PhD)", "References"],
    applicationSteps: ["Apply to Cambridge", "Submit Gates statement", "Department interview", "Final shortlist"],
    applicationStepsAr: ["تقدّم لكامبريدج", "أرسل بيان غيتس", "مقابلة القسم", "القائمة النهائية"],
    officialUrl: "https://www.gatescambridge.org/",
    applicantsCount: 5000, acceptanceRate: 1.5,
  },
  {
    id: "kaust-fellowship",
    type: "scholarship",
    title: "KAUST Fellowship",
    titleAr: "زمالة كاوست",
    organization: "King Abdullah University of Science and Technology",
    organizationAr: "جامعة الملك عبدالله للعلوم والتقنية",
    country: "Saudi Arabia", countryAr: "المملكة العربية السعودية", countryCode: "SA",
    summary: "Fully funded MS/PhD at Saudi Arabia's premier graduate research university.",
    summaryAr: "ماجستير/دكتوراه ممولة بالكامل في جامعة كاوست البحثية الرائدة.",
    description: "All admitted KAUST students automatically receive the KAUST Fellowship, which fully covers tuition, accommodation, and a generous monthly stipend.",
    descriptionAr: "يحصل جميع الطلاب المقبولين في كاوست تلقائيًا على زمالة كاوست التي تغطي بالكامل الرسوم والسكن وبدلًا شهريًا سخيًا.",
    fundingType: "full", deadline: deadlineFor(113), degreeLevel: "masters",
    field: "Science & Engineering", fieldAr: "العلوم والهندسة", duration: "2-5 years", language: "English",
    tags: ["kaust", "saudi", "research"], featured: true, difficulty: "medium",
    eligibility: ["Bachelor's in STEM", "TOEFL/IELTS", "Strong research interest"],
    eligibilityAr: ["بكالوريوس في تخصصات STEM", "TOEFL/IELTS", "اهتمام بحثي قوي"],
    benefits: ["Full tuition", "Monthly stipend $20-30K/yr", "Free housing", "Medical insurance", "Relocation support"],
    benefitsAr: ["رسوم كاملة", "بدل شهري 20-30 ألف $/سنة", "سكن مجاني", "تأمين طبي", "دعم الانتقال"],
    requiredDocuments: ["Transcripts", "Statement of purpose", "CV", "Recommendations", "Test scores"],
    applicationSteps: ["Apply via KAUST portal", "Faculty review", "Interview", "Decision"],
    applicationStepsAr: ["التقديم عبر بوابة كاوست", "مراجعة الكلية", "مقابلة", "القرار"],
    officialUrl: "https://www.kaust.edu.sa/en/study/fellowship",
    applicantsCount: 10000, acceptanceRate: 8,
  },
  {
    id: "mbzuai-scholarship",
    type: "scholarship",
    title: "MBZUAI Full Scholarship",
    titleAr: "منحة جامعة محمد بن زايد للذكاء الاصطناعي",
    organization: "Mohamed bin Zayed University of AI",
    organizationAr: "جامعة محمد بن زايد للذكاء الاصطناعي",
    country: "United Arab Emirates", countryAr: "الإمارات العربية المتحدة", countryCode: "AE",
    summary: "100% scholarship for MS/PhD in AI at the world's first AI graduate research university.",
    summaryAr: "منحة 100% لماجستير/دكتوراه الذكاء الاصطناعي في أول جامعة بحثية متخصصة في العالم.",
    description: "Every admitted MBZUAI student receives a full scholarship covering tuition, accommodation, monthly stipend, healthcare, and travel.",
    descriptionAr: "يحصل كل طالب مقبول في الجامعة على منحة كاملة تغطي الرسوم والسكن والبدل الشهري والرعاية الصحية والسفر.",
    fundingType: "full", deadline: deadlineFor(114), degreeLevel: "masters",
    field: "Artificial Intelligence", fieldAr: "الذكاء الاصطناعي", duration: "2-4 years", language: "English",
    tags: ["uae", "ai", "research"], featured: true, difficulty: "medium",
    eligibility: ["Bachelor's in CS/Engineering/Math", "TOEFL/IELTS", "GRE recommended"],
    eligibilityAr: ["بكالوريوس في الحاسوب/الهندسة/الرياضيات", "TOEFL/IELTS", "GRE مفضل"],
    benefits: ["100% tuition", "Monthly stipend", "Free accommodation", "Health insurance", "Annual flight"],
    benefitsAr: ["رسوم 100%", "بدل شهري", "سكن مجاني", "تأمين صحي", "تذكرة سنوية"],
    requiredDocuments: ["Transcripts", "Statement of purpose", "CV", "References", "Test scores"],
    applicationSteps: ["Online application", "Faculty review", "Interview", "Admission decision"],
    applicationStepsAr: ["التقديم الإلكتروني", "مراجعة الكلية", "مقابلة", "قرار القبول"],
    officialUrl: "https://mbzuai.ac.ae/",
    applicantsCount: 8000, acceptanceRate: 6,
  },
  {
    id: "swiss-government-excellence",
    type: "scholarship",
    title: "Swiss Government Excellence Scholarships",
    titleAr: "منح الحكومة السويسرية للتميز",
    organization: "Swiss Confederation", organizationAr: "الاتحاد السويسري",
    country: "Switzerland", countryAr: "سويسرا", countryCode: "CH",
    summary: "Postgraduate research scholarships at any Swiss public university.",
    summaryAr: "منح بحثية للدراسات العليا في أي جامعة حكومية سويسرية.",
    description: "The Swiss Government Excellence Scholarships are offered to foreign scholars and artists by the Federal Commission for Scholarships.",
    descriptionAr: "تُمنح منح الحكومة السويسرية للتميز للعلماء والفنانين الأجانب من اللجنة الفيدرالية للمنح.",
    fundingType: "full", deadline: deadlineFor(115), degreeLevel: "phd",
    field: "Research", fieldAr: "البحث", duration: "12 months", language: "German/French/Italian/English",
    tags: ["switzerland", "research"], featured: false, difficulty: "high",
    eligibility: ["Masters/PhD already started", "Under 35", "Research project agreed with Swiss professor"],
    eligibilityAr: ["ماجستير/دكتوراه سارية", "تحت 35 عامًا", "مشروع بحث متفق عليه مع أستاذ سويسري"],
    benefits: ["Monthly stipend CHF 1,920+", "Tuition waiver", "Health insurance", "Travel allowance"],
    benefitsAr: ["بدل شهري CHF 1,920+", "إعفاء من الرسوم", "تأمين صحي", "بدل سفر"],
    requiredDocuments: ["Letter of acceptance from Swiss professor", "Research proposal", "CV", "References"],
    applicationSteps: ["Find a Swiss host professor", "Submit via embassy", "Selection by FCS"],
    applicationStepsAr: ["ابحث عن أستاذ سويسري مضيف", "أرسل عبر السفارة", "اختيار اللجنة"],
    officialUrl: "https://www.sbfi.admin.ch/sbfi/en/home/education/scholarships-and-grants/swiss-government-excellence-scholarships.html",
    applicantsCount: 4000, acceptanceRate: 5,
  },
  {
    id: "holland-scholarship",
    type: "scholarship",
    title: "Holland Scholarship",
    titleAr: "منحة هولندا",
    organization: "Dutch Ministry of Education", organizationAr: "وزارة التعليم الهولندية",
    country: "Netherlands", countryAr: "هولندا", countryCode: "NL",
    summary: "€5,000 grant for non-EEA students starting bachelor's or master's in the Netherlands.",
    summaryAr: "منحة 5,000€ للطلاب من خارج المنطقة الاقتصادية الأوروبية لبدء البكالوريوس أو الماجستير في هولندا.",
    description: "The Holland Scholarship is for international students from outside the EEA who want to study at one of the participating Dutch research universities or universities of applied sciences.",
    descriptionAr: "منحة هولندا للطلاب الدوليين من خارج المنطقة الاقتصادية الأوروبية الراغبين في الدراسة في جامعات بحثية هولندية أو جامعات العلوم التطبيقية المشاركة.",
    fundingType: "partial", deadline: deadlineFor(116), degreeLevel: "bachelor",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "1-4 years", language: "English/Dutch",
    tags: ["netherlands"], featured: false, difficulty: "low",
    eligibility: ["Non-EEA citizen", "First-time student in NL", "Admitted to participating university"],
    eligibilityAr: ["من خارج المنطقة الاقتصادية الأوروبية", "أول دراسة في هولندا", "قبول من جامعة مشاركة"],
    benefits: ["€5,000 one-time grant", "Eligible for top-up by host institution"],
    benefitsAr: ["منحة 5,000€ مرة واحدة", "إمكانية إضافة من المؤسسة المضيفة"],
    requiredDocuments: ["University admission", "Motivation letter", "Transcripts"],
    applicationSteps: ["Apply to Dutch institution", "Apply for Holland Scholarship via institution"],
    applicationStepsAr: ["تقدّم لمؤسسة هولندية", "قدّم على منحة هولندا عبر المؤسسة"],
    officialUrl: "https://www.studyinnl.org/finances/holland-scholarship",
    applicantsCount: 25000, acceptanceRate: 20,
  },
  {
    id: "swedish-institute-scholarship",
    type: "scholarship",
    title: "Swedish Institute Scholarships for Global Professionals",
    titleAr: "منح المعهد السويدي للمهنيين العالميين",
    organization: "Swedish Institute", organizationAr: "المعهد السويدي",
    country: "Sweden", countryAr: "السويد", countryCode: "SE",
    summary: "Full scholarship for master's studies in Sweden — tuition, living, travel, insurance.",
    summaryAr: "منحة كاملة لدراسة الماجستير في السويد — رسوم ومعيشة وسفر وتأمين.",
    description: "SISGP is a scholarship program for highly qualified students from listed countries to pursue full-time master's at Swedish universities.",
    descriptionAr: "برنامج منح للطلاب المؤهلين من دول محددة لمتابعة دراسة الماجستير بدوام كامل في الجامعات السويدية.",
    fundingType: "full", deadline: deadlineFor(117), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "1-2 years", language: "English",
    tags: ["sweden", "leadership"], featured: true, difficulty: "high",
    eligibility: ["Citizen of an eligible country", "Demonstrated leadership", "3,000h work experience"],
    eligibilityAr: ["مواطن دولة مؤهلة", "قيادة مثبتة", "3000 ساعة خبرة عمل"],
    benefits: ["Tuition", "Monthly grant SEK 12,000", "Travel grant", "Insurance", "SI Network"],
    benefitsAr: ["الرسوم", "منحة شهرية SEK 12,000", "منحة سفر", "تأمين", "شبكة SI"],
    requiredDocuments: ["Application form", "Motivation letter", "CV", "Reference letters"],
    applicationSteps: ["Apply to Swedish master's program", "Apply for SISGP", "Selection"],
    applicationStepsAr: ["تقدّم لبرنامج ماجستير سويدي", "تقدّم على SISGP", "الاختيار"],
    officialUrl: "https://si.se/en/apply/scholarships/",
    applicantsCount: 11000, acceptanceRate: 3,
  },
  {
    id: "korean-government-kgsp",
    type: "scholarship",
    title: "Korean Government Scholarship Program (GKS)",
    titleAr: "منحة الحكومة الكورية (GKS)",
    organization: "NIIED Korea", organizationAr: "المعهد الوطني للتعليم الدولي - كوريا",
    country: "South Korea", countryAr: "كوريا الجنوبية", countryCode: "KR",
    summary: "Full Korean government scholarship for undergraduate, master's, PhD, and language study.",
    summaryAr: "منحة الحكومة الكورية الكاملة لدراسة البكالوريوس والماجستير والدكتوراه واللغة.",
    description: "GKS provides international students with opportunities to conduct advanced studies at higher educational institutions in Korea, with full tuition, monthly stipend, and Korean language preparation.",
    descriptionAr: "تتيح GKS للطلاب الدوليين إجراء دراسات متقدمة في مؤسسات التعليم العالي الكورية، مع رسوم كاملة وبدل شهري وإعداد لغوي.",
    fundingType: "full", deadline: deadlineFor(118), degreeLevel: "bachelor",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "4-7 years", language: "Korean/English",
    tags: ["korea", "government"], featured: true, difficulty: "medium",
    eligibility: ["Non-Korean citizen", "Under 25 (UG) or 40 (G)", "Academic excellence"],
    eligibilityAr: ["غير حامل للجنسية الكورية", "تحت 25 (بكالوريوس) أو 40 (دراسات عليا)", "تميّز أكاديمي"],
    benefits: ["Full tuition", "Monthly stipend ₩900,000-1,000,000", "Settlement allowance", "Flights", "1-year Korean language"],
    benefitsAr: ["رسوم كاملة", "بدل شهري ₩900,000-1,000,000", "بدل استقرار", "تذاكر طيران", "سنة لغة كورية"],
    requiredDocuments: ["Application form", "Self-introduction", "Study plan", "Transcripts", "Recommendations"],
    applicationSteps: ["Apply via embassy or university", "First selection", "Interview", "Final selection"],
    applicationStepsAr: ["التقديم عبر السفارة أو الجامعة", "الاختيار الأول", "مقابلة", "الاختيار النهائي"],
    officialUrl: "https://www.studyinkorea.go.kr/",
    applicantsCount: 18000, acceptanceRate: 7,
  },
  {
    id: "csc-china-scholarship",
    type: "scholarship",
    title: "Chinese Government Scholarship (CSC)",
    titleAr: "منحة الحكومة الصينية (CSC)",
    organization: "China Scholarship Council", organizationAr: "مجلس المنح الصيني",
    country: "China", countryAr: "الصين", countryCode: "CN",
    summary: "Full Chinese government scholarship across all degree levels at top Chinese universities.",
    summaryAr: "منحة الحكومة الصينية الكاملة لجميع المراحل في أفضل الجامعات الصينية.",
    description: "The Chinese Government Scholarship is set up by the Chinese government to provide financial assistance to international students for studies in Chinese institutions.",
    descriptionAr: "أنشأت الحكومة الصينية المنحة لتقديم المساعدة المالية للطلاب الدوليين للدراسة في المؤسسات الصينية.",
    fundingType: "full", deadline: deadlineFor(119), degreeLevel: "masters",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "1-7 years", language: "Chinese/English",
    tags: ["china", "csc"], featured: true, difficulty: "medium",
    eligibility: ["Non-Chinese citizen", "Under 35 (Master)/40 (PhD)", "Healthy"],
    eligibilityAr: ["غير حامل للجنسية الصينية", "تحت 35 (ماجستير)/40 (دكتوراه)", "لياقة صحية"],
    benefits: ["Full tuition", "Monthly stipend ¥3,000-7,000", "Accommodation", "Health insurance"],
    benefitsAr: ["رسوم كاملة", "بدل شهري ¥3,000-7,000", "سكن", "تأمين صحي"],
    requiredDocuments: ["CSC application", "Transcripts", "Study plan", "References", "Health certificate"],
    applicationSteps: ["Apply via embassy or university", "Document review", "Selection"],
    applicationStepsAr: ["تقدّم عبر السفارة أو الجامعة", "مراجعة الوثائق", "الاختيار"],
    officialUrl: "https://www.campuschina.org/",
    applicantsCount: 60000, acceptanceRate: 12,
  },
  {
    id: "asean-scholarship-singapore",
    type: "scholarship",
    title: "ASEAN Scholarship for Singapore",
    titleAr: "منحة آسيان لسنغافورة",
    organization: "Singapore Ministry of Education", organizationAr: "وزارة التعليم في سنغافورة",
    country: "Singapore", countryAr: "سنغافورة", countryCode: "SG",
    summary: "Pre-university scholarship for ASEAN students at Singapore secondary/JC schools.",
    summaryAr: "منحة ما قبل الجامعة لطلاب آسيان في المدارس الثانوية بسنغافورة.",
    description: "The ASEAN Scholarship is awarded to students from ASEAN member states (excluding Singapore) for secondary and pre-university education in Singapore.",
    descriptionAr: "تُمنح المنحة لطلاب الدول الأعضاء في آسيان (باستثناء سنغافورة) للتعليم الثانوي وما قبل الجامعي في سنغافورة.",
    fundingType: "full", deadline: deadlineFor(120), degreeLevel: "bachelor",
    field: "All Fields", fieldAr: "جميع التخصصات", duration: "4 years", language: "English",
    tags: ["singapore", "asean"], featured: false, difficulty: "high",
    eligibility: ["Citizen of an ASEAN country", "Strong academic record", "Aged 14-16"],
    eligibilityAr: ["مواطن دولة آسيان", "سجل أكاديمي قوي", "العمر 14-16"],
    benefits: ["Tuition fees", "Annual allowance", "Settling-in allowance", "Flights"],
    benefitsAr: ["الرسوم الدراسية", "بدل سنوي", "بدل استقرار", "تذاكر طيران"],
    requiredDocuments: ["School records", "References", "Application form"],
    applicationSteps: ["Online application", "Selection test", "Interview", "Award"],
    applicationStepsAr: ["التقديم الإلكتروني", "اختبار الاختيار", "مقابلة", "منح"],
    officialUrl: "https://www.moe.gov.sg/financial-matters/awards-scholarships/asean-scholarships",
    applicantsCount: 5000, acceptanceRate: 5,
  },
];

// ===== TEMPLATED PER-COUNTRY OPPORTUNITIES =====
// Generates: government scholarship, university scholarships, work visa, postdoc, language program for each major destination.

const POPULAR_DESTINATIONS = Object.keys(TOP_UNIVERSITIES);

interface Template {
  type: "scholarship" | "migration";
  kind: string;
  title: (c: { name: string; nameAr: string }) => { en: string; ar: string };
  organization: (c: { name: string; nameAr: string }) => { en: string; ar: string };
  summary: (c: { name: string; nameAr: string }) => { en: string; ar: string };
  description: (c: { name: string; nameAr: string }) => { en: string; ar: string };
  fundingType: string;
  degreeLevel: string;
  duration: string;
  difficulty: "low" | "medium" | "high";
  fieldIndex?: number;
  benefits: () => { en: string[]; ar: string[] };
  eligibility: (c: { name: string; nameAr: string }) => { en: string[]; ar: string[] };
  applicationSteps: () => { en: string[]; ar: string[] };
  url: (code: string) => string;
}

const TEMPLATES: Template[] = [
  {
    type: "scholarship", kind: "gov-undergrad",
    title: (c) => ({ en: `Government of ${c.name} Undergraduate Scholarship`, ar: `منحة حكومة ${c.nameAr} للبكالوريوس` }),
    organization: (c) => ({ en: `Ministry of Education of ${c.name}`, ar: `وزارة التعليم في ${c.nameAr}` }),
    summary: (c) => ({ en: `Government-funded undergraduate scholarship for international students in ${c.name}.`, ar: `منحة بكالوريوس حكومية للطلاب الدوليين في ${c.nameAr}.` }),
    description: (c) => ({ en: `A full national scholarship offered by the government of ${c.name} to attract top international undergraduate students. Covers tuition, accommodation, and a monthly living allowance, with optional language preparation in the first year.`, ar: `منحة وطنية كاملة تقدمها حكومة ${c.nameAr} لاستقطاب أفضل طلاب البكالوريوس الدوليين. تغطي الرسوم الدراسية والسكن وبدلًا شهريًا للمعيشة، مع إمكانية إعداد لغوي في السنة الأولى.` }),
    fundingType: "full", degreeLevel: "bachelor", duration: "4 years", difficulty: "high",
    benefits: () => ({ en: ["Full tuition", "Monthly stipend", "Accommodation", "Health insurance", "Round-trip flights"], ar: ["رسوم دراسية كاملة", "راتب شهري", "سكن", "تأمين صحي", "تذاكر طيران ذهابًا وإيابًا"] }),
    eligibility: (c) => ({ en: ["Non-citizen of " + c.name, "High school diploma with strong grades", "Language proficiency", "Age limit applies"], ar: ["غير حامل لجنسية " + c.nameAr, "شهادة ثانوية بدرجات قوية", "إتقان اللغة", "حد عمري"] }),
    applicationSteps: () => ({ en: ["Submit online application", "Document verification", "Academic test or interview", "Final selection"], ar: ["تقديم الطلب إلكترونيًا", "التحقق من الوثائق", "اختبار أكاديمي أو مقابلة", "الاختيار النهائي"] }),
    url: (code) => `https://www.studyin${code.toLowerCase()}.gov`,
  },
  {
    type: "scholarship", kind: "gov-masters",
    title: (c) => ({ en: `${c.name} Government Masters Scholarship`, ar: `منحة حكومة ${c.nameAr} للماجستير` }),
    organization: (c) => ({ en: `Ministry of Higher Education of ${c.name}`, ar: `وزارة التعليم العالي في ${c.nameAr}` }),
    summary: (c) => ({ en: `Government masters scholarship in ${c.name} with full funding.`, ar: `منحة ماجستير حكومية في ${c.nameAr} بتمويل كامل.` }),
    description: (c) => ({ en: `Targeted at outstanding international graduates, this national masters scholarship in ${c.name} provides full tuition, monthly stipend, and access to local research networks.`, ar: `موجهة للخريجين الدوليين المتميزين، توفر هذه المنحة الوطنية للماجستير في ${c.nameAr} رسومًا كاملة وبدلًا شهريًا والوصول إلى شبكات البحث المحلية.` }),
    fundingType: "full", degreeLevel: "masters", duration: "1-2 years", difficulty: "high",
    benefits: () => ({ en: ["Tuition waiver", "Monthly stipend", "Insurance", "Travel grant", "Research budget"], ar: ["إعفاء من الرسوم", "بدل شهري", "تأمين", "منحة سفر", "ميزانية بحثية"] }),
    eligibility: (c) => ({ en: ["Bachelor's degree", "Above-average GPA", `Admission to a ${c.name} institution`], ar: ["درجة البكالوريوس", "معدل أعلى من المتوسط", `قبول في مؤسسة بـ${c.nameAr}`] }),
    applicationSteps: () => ({ en: ["Secure university admission", "Submit scholarship application", "Interview", "Award decision"], ar: ["الحصول على قبول جامعي", "تقديم طلب المنحة", "مقابلة", "قرار المنح"] }),
    url: (code) => `https://www.${code.toLowerCase()}.gov/scholarships`,
  },
  {
    type: "scholarship", kind: "gov-phd",
    title: (c) => ({ en: `${c.name} National PhD Fellowship`, ar: `زمالة الدكتوراه الوطنية في ${c.nameAr}` }),
    organization: (c) => ({ en: `${c.name} Research Council`, ar: `مجلس البحوث في ${c.nameAr}` }),
    summary: (c) => ({ en: `PhD fellowship at any accredited university in ${c.name}.`, ar: `زمالة دكتوراه في أي جامعة معتمدة في ${c.nameAr}.` }),
    description: (c) => ({ en: `Multi-year doctoral fellowship in ${c.name} for international researchers, covering full tuition, generous stipend, and research/conference budgets.`, ar: `زمالة دكتوراه متعددة السنوات في ${c.nameAr} للباحثين الدوليين، تغطي الرسوم الكاملة وبدل سخي وميزانيات بحث ومؤتمرات.` }),
    fundingType: "full", degreeLevel: "phd", duration: "3-4 years", difficulty: "high", fieldIndex: 4,
    benefits: () => ({ en: ["Full tuition", "Annual stipend", "Conference travel", "Research budget", "Health coverage"], ar: ["رسوم كاملة", "بدل سنوي", "سفر للمؤتمرات", "ميزانية بحثية", "تغطية صحية"] }),
    eligibility: (c) => ({ en: ["Master's degree", "Research proposal", `Supervisor at a ${c.name} university`], ar: ["درجة الماجستير", "مقترح بحثي", `مشرف في جامعة بـ${c.nameAr}`] }),
    applicationSteps: () => ({ en: ["Identify supervisor", "Develop proposal", "Submit application", "Interview", "Selection"], ar: ["تحديد المشرف", "تطوير المقترح", "تقديم الطلب", "مقابلة", "الاختيار"] }),
    url: (code) => `https://research.${code.toLowerCase()}.gov`,
  },
  {
    type: "scholarship", kind: "language",
    title: (c) => ({ en: `Summer Language Program in ${c.name}`, ar: `برنامج لغة صيفي في ${c.nameAr}` }),
    organization: (c) => ({ en: `Cultural Council of ${c.name}`, ar: `المجلس الثقافي بـ${c.nameAr}` }),
    summary: (c) => ({ en: `Short-term scholarship for intensive language and culture in ${c.name}.`, ar: `منحة قصيرة لتعلم اللغة والثقافة المكثف في ${c.nameAr}.` }),
    description: (c) => ({ en: `Three-month immersive language scholarship in ${c.name} including coursework, accommodation with host families, and cultural excursions.`, ar: `منحة لغوية انغماسية لمدة ثلاثة أشهر في ${c.nameAr} تشمل الدراسة والسكن مع عائلات مضيفة ورحلات ثقافية.` }),
    fundingType: "full", degreeLevel: "certificate", duration: "3 months", difficulty: "low",
    benefits: () => ({ en: ["Course fees", "Accommodation", "Stipend", "Cultural program"], ar: ["رسوم الدورة", "سكن", "بدل", "برنامج ثقافي"] }),
    eligibility: (c) => ({ en: ["Aged 18-35", "Beginner-intermediate language level", "Interest in " + c.name + " culture"], ar: ["العمر 18-35", "مستوى لغة مبتدئ-متوسط", "اهتمام بثقافة " + c.nameAr] }),
    applicationSteps: () => ({ en: ["Online application", "Motivation video", "Selection"], ar: ["التقديم الإلكتروني", "فيديو دوافع", "الاختيار"] }),
    url: (code) => `https://culture.${code.toLowerCase()}.gov/language`,
  },
  {
    type: "scholarship", kind: "stem-women",
    title: (c) => ({ en: `Women in STEM Scholarship — ${c.name}`, ar: `منحة المرأة في STEM — ${c.nameAr}` }),
    organization: (c) => ({ en: `${c.name} STEM Initiative`, ar: `مبادرة STEM في ${c.nameAr}` }),
    summary: (c) => ({ en: `Scholarship empowering women to pursue STEM degrees in ${c.name}.`, ar: `منحة لتمكين النساء من دراسة تخصصات STEM في ${c.nameAr}.` }),
    description: (c) => ({ en: `Designed to close the gender gap in STEM, this scholarship covers tuition and stipend for women pursuing engineering, computer science, mathematics or natural sciences in ${c.name}.`, ar: `مصممة لسد الفجوة بين الجنسين في STEM، تغطي هذه المنحة الرسوم والبدل للنساء اللواتي يدرسن الهندسة وعلوم الحاسوب والرياضيات أو العلوم الطبيعية في ${c.nameAr}.` }),
    fundingType: "partial", degreeLevel: "bachelor", duration: "3-4 years", difficulty: "medium", fieldIndex: 1,
    benefits: () => ({ en: ["Tuition (50-100%)", "Monthly stipend", "Mentorship program", "Networking events"], ar: ["رسوم (50-100%)", "بدل شهري", "برنامج إرشاد", "فعاليات تشبيك"] }),
    eligibility: (c) => ({ en: ["Female applicants", "Strong STEM background", `Admitted to a ${c.name} program`], ar: ["متقدمات إناث", "خلفية STEM قوية", `قبول في برنامج بـ${c.nameAr}`] }),
    applicationSteps: () => ({ en: ["Online form", "Essays", "Interview", "Mentor matching"], ar: ["نموذج إلكتروني", "مقالات", "مقابلة", "ترشيح المرشد"] }),
    url: (code) => `https://stem-women.${code.toLowerCase()}.org`,
  },
  {
    type: "migration", kind: "skilled-visa",
    title: (c) => ({ en: `${c.name} Skilled Worker Visa`, ar: `تأشيرة العمل الماهر في ${c.nameAr}` }),
    organization: (c) => ({ en: `Immigration Services of ${c.name}`, ar: `خدمات الهجرة في ${c.nameAr}` }),
    summary: (c) => ({ en: `Work visa for skilled professionals to live and work in ${c.name}.`, ar: `تأشيرة عمل للمهنيين المهرة للعيش والعمل في ${c.nameAr}.` }),
    description: (c) => ({ en: `Points-based skilled migration pathway to ${c.name} for professionals in occupations on the in-demand list. Successful applicants can bring family members and may apply for permanent residency after several years.`, ar: `مسار هجرة قائم على النقاط للمهنيين المهرة في المهن المطلوبة في ${c.nameAr}. يستطيع المتقدم الناجح إحضار عائلته والتقدم للإقامة الدائمة بعد عدة سنوات.` }),
    fundingType: "self", degreeLevel: "any", duration: "2-5 years", difficulty: "medium", fieldIndex: 3,
    benefits: () => ({ en: ["Live and work in country", "Bring family", "Path to permanent residency", "Access to public services"], ar: ["العيش والعمل في الدولة", "اصطحاب العائلة", "مسار للإقامة الدائمة", "الوصول للخدمات العامة"] }),
    eligibility: (c) => ({ en: ["Job offer or skill match", "Language test (e.g. IELTS)", "Skills assessment", "Clean record"], ar: ["عرض عمل أو تطابق مهارات", "اختبار لغة (مثل IELTS)", "تقييم مهارات", "سجل نظيف"] }),
    applicationSteps: () => ({ en: ["Skills assessment", "Online application", "Submit documents", "Biometrics", "Decision"], ar: ["تقييم المهارات", "التقديم الإلكتروني", "تقديم الوثائق", "البصمات", "القرار"] }),
    url: (code) => `https://immigration.${code.toLowerCase()}.gov/skilled`,
  },
  {
    type: "migration", kind: "post-study-work",
    title: (c) => ({ en: `${c.name} Post-Study Work Permit`, ar: `تصريح عمل ما بعد الدراسة في ${c.nameAr}` }),
    organization: (c) => ({ en: `Immigration Authority of ${c.name}`, ar: `سلطة الهجرة في ${c.nameAr}` }),
    summary: (c) => ({ en: `Stay and work in ${c.name} after graduating from a local university.`, ar: `الإقامة والعمل في ${c.nameAr} بعد التخرج من جامعة محلية.` }),
    description: (c) => ({ en: `Open work permit allowing international graduates from ${c.name} institutions to gain work experience in any field, often a critical first step toward permanent residency.`, ar: `تصريح عمل مفتوح يتيح للخريجين الدوليين من مؤسسات ${c.nameAr} اكتساب خبرة عمل في أي مجال، وهي خطوة أولى مهمة نحو الإقامة الدائمة.` }),
    fundingType: "self", degreeLevel: "any", duration: "1-3 years", difficulty: "low", fieldIndex: 3,
    benefits: () => ({ en: ["Open work permit", "Work for any employer", "Often counts toward residency"], ar: ["تصريح عمل مفتوح", "العمل لأي صاحب عمل", "غالبًا يُحتسب للإقامة"] }),
    eligibility: (c) => ({ en: [`Graduate of ${c.name} institution`, "Apply within 90-180 days of graduation", "Valid passport"], ar: [`خريج مؤسسة ${c.nameAr}`, "التقديم خلال 90-180 يومًا من التخرج", "جواز سفر ساري"] }),
    applicationSteps: () => ({ en: ["Gather graduation documents", "Online application", "Pay fees", "Receive permit"], ar: ["جمع وثائق التخرج", "التقديم الإلكتروني", "دفع الرسوم", "استلام التصريح"] }),
    url: (code) => `https://immigration.${code.toLowerCase()}.gov/post-study`,
  },
  {
    type: "migration", kind: "entrepreneur",
    title: (c) => ({ en: `${c.name} Startup / Entrepreneur Visa`, ar: `تأشيرة ريادة الأعمال في ${c.nameAr}` }),
    organization: (c) => ({ en: `${c.name} Investment Board`, ar: `هيئة الاستثمار في ${c.nameAr}` }),
    summary: (c) => ({ en: `Visa pathway for founders launching innovative startups in ${c.name}.`, ar: `تأشيرة لمؤسسي الشركات الناشئة المبتكرة في ${c.nameAr}.` }),
    description: (c) => ({ en: `Designed to attract international founders, this visa requires an endorsed business plan or investor backing, and grants residency rights to develop and scale your startup in ${c.name}.`, ar: `مصممة لاستقطاب المؤسسين الدوليين، تتطلب هذه التأشيرة خطة عمل معتمدة أو دعم مستثمر، وتمنح حقوق الإقامة لتطوير شركتك الناشئة وتوسعها في ${c.nameAr}.` }),
    fundingType: "self", degreeLevel: "any", duration: "2 years", difficulty: "medium", fieldIndex: 3,
    benefits: () => ({ en: ["Residency to launch startup", "Bring core team", "Often renewable", "Access to incubators"], ar: ["إقامة لإطلاق الشركة", "اصطحاب الفريق الأساسي", "قابلة للتجديد", "الوصول إلى الحاضنات"] }),
    eligibility: (c) => ({ en: ["Innovative business plan", "Endorsement from approved body", "Sufficient funds", "English/local language"], ar: ["خطة عمل مبتكرة", "اعتماد من جهة معتمدة", "تمويل كافٍ", "إنجليزية أو لغة محلية"] }),
    applicationSteps: () => ({ en: ["Secure endorsement", "Apply for visa", "Attend interview", "Approval"], ar: ["الحصول على الاعتماد", "تقديم طلب التأشيرة", "حضور المقابلة", "الموافقة"] }),
    url: (code) => `https://startup.${code.toLowerCase()}.gov`,
  },
];

// Per-university scholarship template
const UNI_TEMPLATES: Array<{
  kind: string;
  level: string;
  fundingType: string;
  duration: string;
  difficulty: "low" | "medium" | "high";
  fieldIndex: number;
}> = [
  { kind: "merit", level: "bachelor", fundingType: "partial", duration: "3-4 years", difficulty: "medium", fieldIndex: 0 },
  { kind: "international", level: "masters", fundingType: "partial", duration: "1-2 years", difficulty: "medium", fieldIndex: 3 },
  { kind: "research-phd", level: "phd", fundingType: "full", duration: "3-5 years", difficulty: "high", fieldIndex: 4 },
];

function buildUniversityOpps(): Opp[] {
  const out: Opp[] = [];
  for (const code of POPULAR_DESTINATIONS) {
    const country = COUNTRY_BY_CODE[code];
    if (!country) continue;
    const unis = TOP_UNIVERSITIES[code] ?? [];
    for (const uni of unis) {
      for (let ti = 0; ti < UNI_TEMPLATES.length; ti++) {
        const tpl = UNI_TEMPLATES[ti];
        const id = slug(`${uni.name}-${tpl.kind}-${tpl.level}`);
        const seed = hashStr(id);
        const fld = fieldByIndex(tpl.fieldIndex + (seed % 5));
        const titleEn =
          tpl.kind === "merit"
            ? `${uni.name} Merit Scholarship for International Undergraduates`
            : tpl.kind === "international"
            ? `${uni.name} International Master's Scholarship`
            : `${uni.name} Doctoral Research Fellowship`;
        const titleAr =
          tpl.kind === "merit"
            ? `منحة التميز الدولية للبكالوريوس في ${uni.nameAr}`
            : tpl.kind === "international"
            ? `منحة الماجستير الدولية في ${uni.nameAr}`
            : `زمالة الدكتوراه البحثية في ${uni.nameAr}`;
        out.push({
          id,
          type: "scholarship",
          title: titleEn,
          titleAr,
          organization: uni.name,
          organizationAr: uni.nameAr,
          country: country.name,
          countryAr: country.nameAr,
          countryCode: code,
          summary:
            tpl.kind === "research-phd"
              ? `Fully funded doctoral fellowship at ${uni.name}, ${uni.city}, with stipend, tuition waiver and research budget.`
              : `${tpl.fundingType === "full" ? "Full" : "Partial"} scholarship at ${uni.name} (${uni.city}) for top international ${tpl.level === "bachelor" ? "undergraduates" : "graduate"} students.`,
          summaryAr:
            tpl.kind === "research-phd"
              ? `زمالة دكتوراه ممولة بالكامل في ${uni.nameAr}، ${uni.city}، مع بدل شهري وإعفاء من الرسوم وميزانية بحثية.`
              : `${tpl.fundingType === "full" ? "منحة كاملة" : "منحة جزئية"} في ${uni.nameAr} (${uni.city}) لأفضل ${tpl.level === "bachelor" ? "طلاب البكالوريوس" : "طلاب الدراسات العليا"} الدوليين.`,
          description: `${uni.name} offers this competitive scholarship to attract outstanding international students. Awards are renewable based on academic performance. Successful applicants gain access to research labs, mentorship, and global alumni networks.`,
          descriptionAr: `تقدم ${uni.nameAr} هذه المنحة التنافسية لاستقطاب الطلاب الدوليين المتميزين. تجدد المنحة بناءً على الأداء الأكاديمي. يحصل الفائزون على الوصول إلى مختبرات البحث والإرشاد وشبكات الخريجين العالمية.`,
          fundingType: tpl.fundingType,
          deadline: deadlineFor(seed),
          degreeLevel: tpl.level,
          field: fld.en,
          fieldAr: fld.ar,
          duration: tpl.duration,
          language: langOf(code),
          tags: [code.toLowerCase(), tpl.kind, ...fld.tags],
          featured: false,
          difficulty: tpl.difficulty,
          eligibility: [
            tpl.level === "bachelor" ? "High school diploma" : tpl.level === "masters" ? "Bachelor's degree" : "Master's degree",
            "Proof of language proficiency",
            `Admission to ${uni.name}`,
            "Strong academic record",
          ],
          eligibilityAr: [
            tpl.level === "bachelor" ? "شهادة الثانوية العامة" : tpl.level === "masters" ? "درجة البكالوريوس" : "درجة الماجستير",
            "إثبات إتقان اللغة",
            `قبول في ${uni.nameAr}`,
            "سجل أكاديمي قوي",
          ],
          benefits:
            tpl.fundingType === "full"
              ? ["Full tuition waiver", "Monthly stipend", "Health insurance", "Travel grant"]
              : ["Partial tuition (25-75%)", "Renewable based on grades", "Access to mentorship"],
          benefitsAr:
            tpl.fundingType === "full"
              ? ["إعفاء كامل من الرسوم", "بدل شهري", "تأمين صحي", "منحة سفر"]
              : ["رسوم جزئية (25-75%)", "قابلة للتجديد بناءً على الدرجات", "الوصول إلى الإرشاد"],
          requiredDocuments: ["University application", "Transcripts", "Personal statement", "Recommendation letters", "Language test"],
          applicationSteps: ["Apply for admission", "Submit scholarship form", "Provide supporting documents", "Interview (if shortlisted)", "Decision"],
          applicationStepsAr: ["تقدّم للقبول", "أرسل نموذج المنحة", "قدّم الوثائق الداعمة", "مقابلة (إن وُصلت للقائمة)", "القرار"],
          officialUrl: `https://${slug(uni.name)}.edu/scholarships`,
          applicantsCount: 500 + (seed % 9500),
          acceptanceRate: 3 + (seed % 25),
        });
      }
    }
  }
  return out;
}

function buildCountryTemplateOpps(): Opp[] {
  const out: Opp[] = [];
  for (const code of POPULAR_DESTINATIONS) {
    const country = COUNTRY_BY_CODE[code];
    if (!country) continue;
    for (const tpl of TEMPLATES) {
      const titles = tpl.title(country);
      const id = slug(`${code}-${tpl.kind}`);
      const seed = hashStr(id);
      const fld = fieldByIndex((tpl.fieldIndex ?? seed) + (seed % 4));
      const benefits = tpl.benefits();
      const elig = tpl.eligibility(country);
      const steps = tpl.applicationSteps();
      const orgs = tpl.organization(country);
      const summaries = tpl.summary(country);
      const descs = tpl.description(country);
      out.push({
        id,
        type: tpl.type,
        title: titles.en,
        titleAr: titles.ar,
        organization: orgs.en,
        organizationAr: orgs.ar,
        country: country.name,
        countryAr: country.nameAr,
        countryCode: code,
        summary: summaries.en,
        summaryAr: summaries.ar,
        description: descs.en,
        descriptionAr: descs.ar,
        fundingType: tpl.fundingType,
        deadline: deadlineFor(seed),
        degreeLevel: tpl.degreeLevel,
        field: fld.en,
        fieldAr: fld.ar,
        duration: tpl.duration,
        language: langOf(code),
        tags: [code.toLowerCase(), tpl.kind, ...fld.tags],
        featured: false,
        difficulty: tpl.difficulty,
        eligibility: elig.en,
        eligibilityAr: elig.ar,
        benefits: benefits.en,
        benefitsAr: benefits.ar,
        requiredDocuments: ["Passport", "Application form", "Supporting documents", "Language proof", "References"],
        applicationSteps: steps.en,
        applicationStepsAr: steps.ar,
        officialUrl: tpl.url(code),
        applicantsCount: 1000 + (seed % 19000),
        acceptanceRate: 5 + (seed % 30),
      });
    }
  }
  return out;
}

// Lighter coverage for ALL countries: at least one general scholarship + one work pathway each.
function buildEveryCountryOpps(): Opp[] {
  const out: Opp[] = [];
  const handled = new Set(POPULAR_DESTINATIONS);
  for (const c of COUNTRIES) {
    if (handled.has(c.code)) continue;
    const sId = slug(`${c.code}-general-scholarship`);
    const mId = slug(`${c.code}-work-visa`);
    const sSeed = hashStr(sId);
    const mSeed = hashStr(mId);
    const sFld = fieldByIndex(sSeed % FIELDS.length);
    out.push({
      id: sId,
      type: "scholarship",
      title: `${c.name} International Scholarship Programme`,
      titleAr: `برنامج المنح الدولية في ${c.nameAr}`,
      organization: `Ministry of Education of ${c.name}`,
      organizationAr: `وزارة التعليم في ${c.nameAr}`,
      country: c.name, countryAr: c.nameAr, countryCode: c.code,
      summary: `Government-supported scholarship for international students choosing ${c.name} as their study destination.`,
      summaryAr: `منحة حكومية مدعومة للطلاب الدوليين الذين يختارون ${c.nameAr} كوجهة دراسية.`,
      description: `A national scholarship designed to attract qualified international students to study at universities in ${c.name}. Coverage varies by program and institution; applicants typically need a confirmed admission offer from a participating university.`,
      descriptionAr: `منحة وطنية مصممة لاستقطاب الطلاب الدوليين المؤهلين للدراسة في جامعات ${c.nameAr}. تختلف التغطية حسب البرنامج والمؤسسة؛ يحتاج المتقدمون عادةً إلى عرض قبول مؤكد من جامعة مشاركة.`,
      fundingType: sSeed % 2 === 0 ? "partial" : "full",
      deadline: deadlineFor(sSeed), degreeLevel: ["bachelor", "masters", "phd"][sSeed % 3],
      field: sFld.en, fieldAr: sFld.ar, duration: "1-4 years", language: langOf(c.code),
      tags: [c.code.toLowerCase(), "general", ...sFld.tags],
      featured: false, difficulty: "medium",
      eligibility: ["Non-citizen", "Admission to a participating university", "Language proficiency"],
      eligibilityAr: ["غير حامل للجنسية", "قبول من جامعة مشاركة", "إتقان اللغة"],
      benefits: ["Tuition support", "Stipend (where applicable)", "Insurance"],
      benefitsAr: ["دعم الرسوم", "بدل (عند توفره)", "تأمين"],
      requiredDocuments: ["Passport", "Transcripts", "Admission letter", "Language certificate"],
      applicationSteps: ["Secure university admission", "Apply for scholarship", "Document review", "Decision"],
      applicationStepsAr: ["الحصول على قبول جامعي", "التقديم على المنحة", "مراجعة الوثائق", "القرار"],
      officialUrl: `https://www.studyin${c.code.toLowerCase()}.org`,
      applicantsCount: 200 + (sSeed % 4800), acceptanceRate: 5 + (sSeed % 35),
    });
    out.push({
      id: mId,
      type: "migration",
      title: `${c.name} Work & Residence Pathway`,
      titleAr: `مسار العمل والإقامة في ${c.nameAr}`,
      organization: `Immigration Department of ${c.name}`,
      organizationAr: `إدارة الهجرة في ${c.nameAr}`,
      country: c.name, countryAr: c.nameAr, countryCode: c.code,
      summary: `Work visa and residence options for foreign professionals in ${c.name}.`,
      summaryAr: `خيارات تأشيرة عمل وإقامة للمهنيين الأجانب في ${c.nameAr}.`,
      description: `Overview of available work visas and residence permits in ${c.name}. Eligibility usually depends on a confirmed job offer, demonstrated skills, and clean background; details vary by occupation and demand.`,
      descriptionAr: `نظرة عامة على تأشيرات العمل وتصاريح الإقامة المتاحة في ${c.nameAr}. الأهلية عادة تعتمد على عرض عمل مؤكد ومهارات مثبتة وسجل نظيف؛ التفاصيل تختلف حسب المهنة والطلب.`,
      fundingType: "self",
      deadline: deadlineFor(mSeed), degreeLevel: "any",
      field: "Business & Management", fieldAr: "إدارة الأعمال", duration: "1-3 years",
      language: langOf(c.code),
      tags: [c.code.toLowerCase(), "work-visa"],
      featured: false, difficulty: "medium",
      eligibility: ["Job offer or self-employment plan", "Valid passport", "Clean criminal record"],
      eligibilityAr: ["عرض عمل أو خطة عمل حر", "جواز سفر ساري", "سجل جنائي نظيف"],
      benefits: ["Right to work", "Renewable residence permit", "Path to long-term stay (varies)"],
      benefitsAr: ["حق العمل", "إقامة قابلة للتجديد", "مسار للإقامة طويلة الأمد (يختلف)"],
      requiredDocuments: ["Passport", "Employment contract", "Background check", "Health certificate"],
      applicationSteps: ["Receive job offer", "Submit visa application", "Biometrics", "Decision"],
      applicationStepsAr: ["استلام عرض العمل", "تقديم طلب التأشيرة", "البصمات", "القرار"],
      officialUrl: `https://immigration.${c.code.toLowerCase()}.gov`,
      applicantsCount: 100 + (mSeed % 2900), acceptanceRate: 30 + (mSeed % 50),
    });
  }
  return out;
}

export function buildAllOpportunities(): Opp[] {
  const all = [
    ...CURATED,
    ...buildCountryTemplateOpps(),
    ...buildUniversityOpps(),
    ...buildEveryCountryOpps(),
  ];
  // Dedupe by id (curated takes precedence — appears first)
  const seen = new Set<string>();
  const unique: Opp[] = [];
  for (const o of all) {
    if (seen.has(o.id)) continue;
    seen.add(o.id);
    unique.push(o);
  }
  return unique;
}
