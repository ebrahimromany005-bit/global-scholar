import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

export const STRINGS = {
  appName: { en: "Global Scholar & Migration Guide", ar: "دليل المنح والهجرة العالمي" },
  appShort: { en: "Scholar Guide", ar: "دليل المنح" },
  tagline: { en: "Your passport to a world of opportunity", ar: "جوازك إلى عالم من الفرص" },

  navHome: { en: "Home", ar: "الرئيسية" },
  navSearch: { en: "Search", ar: "استكشاف" },
  navMap: { en: "Map", ar: "الخريطة" },
  navApplications: { en: "Applications", ar: "طلباتي" },
  navDocuments: { en: "Documents", ar: "وثائقي" },
  navCalendar: { en: "Calendar", ar: "التقويم" },
  navResources: { en: "Learn", ar: "تعلّم" },
  navChat: { en: "ScholarBot", ar: "سكولاربوت" },
  navProfile: { en: "Profile", ar: "الحساب" },
  navNotifications: { en: "Notifications", ar: "الإشعارات" },

  searchPlaceholder: { en: "Search scholarships, countries, fields...", ar: "ابحث عن منح، دول، تخصصات..." },
  searchCta: { en: "Search", ar: "بحث" },

  heroTitle: { en: "Find the scholarship that changes everything", ar: "اعثر على المنحة التي تغيّر مسار حياتك" },
  heroSubtitle: {
    en: "Discover thousands of scholarships and migration programs from around the world. Curated, bilingual, and free.",
    ar: "اكتشف آلاف المنح الدراسية وبرامج الهجرة من حول العالم. مختارة بعناية، ثنائية اللغة، ومجانية بالكامل.",
  },
  heroCtaPrimary: { en: "Explore opportunities", ar: "ابدأ الاستكشاف" },
  heroCtaSecondary: { en: "Talk to ScholarBot", ar: "تحدّث مع سكولاربوت" },

  featured: { en: "Featured opportunities", ar: "فرص مميزة" },
  trending: { en: "Trending now", ar: "الأكثر رواجاً" },
  recommended: { en: "Picked for you", ar: "اختيارات لك" },
  upcomingDeadlines: { en: "Upcoming deadlines", ar: "مواعيد نهائية قادمة" },
  resourcesHighlight: { en: "Learn how to win", ar: "تعلّم كيف تفوز" },
  exploreAll: { en: "Explore all", ar: "عرض الكل" },
  viewAll: { en: "View all", ar: "عرض الكل" },

  filterAll: { en: "All", ar: "الكل" },
  filterType: { en: "Type", ar: "النوع" },
  filterCountry: { en: "Country", ar: "الدولة" },
  filterField: { en: "Field", ar: "التخصص" },
  filterDegree: { en: "Degree", ar: "الدرجة" },
  filterFunding: { en: "Funding", ar: "التمويل" },
  filterLanguage: { en: "Language", ar: "لغة الدراسة" },
  filterSort: { en: "Sort", ar: "الترتيب" },
  sortRecent: { en: "Most recent", ar: "الأحدث" },
  sortDeadline: { en: "By deadline", ar: "حسب الموعد" },
  sortPopular: { en: "Most popular", ar: "الأكثر شعبية" },
  resultsCount: { en: "results", ar: "نتيجة" },
  noResults: { en: "No opportunities match your filters yet.", ar: "لا توجد فرص تطابق تصفيتك حتى الآن." },
  clearFilters: { en: "Clear filters", ar: "مسح التصفية" },

  typeScholarship: { en: "Scholarship", ar: "منحة دراسية" },
  typeMigration: { en: "Migration", ar: "هجرة" },

  fundingFull: { en: "Fully funded", ar: "ممولة بالكامل" },
  fundingPartial: { en: "Partial", ar: "جزئية" },
  fundingTuition: { en: "Tuition only", ar: "الرسوم فقط" },
  fundingStipend: { en: "Stipend", ar: "راتب" },
  fundingVisa: { en: "Visa", ar: "تأشيرة" },
  fundingWork: { en: "Work permit", ar: "تصريح عمل" },

  deadline: { en: "Deadline", ar: "آخر موعد" },
  duration: { en: "Duration", ar: "المدة" },
  language: { en: "Language", ar: "لغة الدراسة" },
  field: { en: "Field", ar: "التخصص" },
  organization: { en: "Organization", ar: "الجهة المنظمة" },
  degree: { en: "Degree level", ar: "الدرجة العلمية" },
  applicants: { en: "applicants", ar: "متقدّم" },
  acceptanceRate: { en: "Acceptance rate", ar: "نسبة القبول" },

  save: { en: "Save", ar: "حفظ" },
  saved: { en: "Saved", ar: "محفوظة" },
  unsave: { en: "Remove", ar: "إزالة" },
  trackThis: { en: "Track this", ar: "تتبّع هذه" },
  applyNow: { en: "Visit official site", ar: "زر الموقع الرسمي" },
  details: { en: "View details", ar: "عرض التفاصيل" },

  eligibility: { en: "Eligibility", ar: "شروط الأهلية" },
  benefits: { en: "Benefits", ar: "المزايا" },
  requiredDocuments: { en: "Required documents", ar: "الوثائق المطلوبة" },
  applicationSteps: { en: "Application steps", ar: "خطوات التقديم" },
  admissionChance: { en: "Admission probability", ar: "احتمالية القبول" },

  appStatus: {
    en: {
      interested: "Interested",
      preparing: "Preparing",
      submitted: "Submitted",
      interview: "Interview",
      accepted: "Accepted",
      rejected: "Rejected",
    },
    ar: {
      interested: "مهتم",
      preparing: "قيد التحضير",
      submitted: "تم التقديم",
      interview: "مقابلة",
      accepted: "مقبول",
      rejected: "مرفوض",
    },
  },

  myApplications: { en: "My applications", ar: "طلباتي" },
  myDocuments: { en: "My documents", ar: "وثائقي" },
  totalApplications: { en: "Total applications", ar: "إجمالي الطلبات" },
  inProgress: { en: "In progress", ar: "قيد المتابعة" },
  successRate: { en: "Success rate", ar: "معدل النجاح" },
  notes: { en: "Notes", ar: "ملاحظات" },
  status: { en: "Status", ar: "الحالة" },
  progress: { en: "Progress", ar: "التقدم" },
  delete: { en: "Delete", ar: "حذف" },
  edit: { en: "Edit", ar: "تعديل" },
  save_action: { en: "Save changes", ar: "حفظ التغييرات" },
  cancel: { en: "Cancel", ar: "إلغاء" },
  add: { en: "Add", ar: "إضافة" },
  addApp: { en: "Track an opportunity", ar: "تتبّع فرصة" },
  noApplicationsYet: { en: "No applications tracked yet. Find an opportunity to begin.", ar: "لم تتتبع أي طلبات بعد. اعثر على فرصة لتبدأ." },

  addDoc: { en: "Add document", ar: "إضافة وثيقة" },
  docName: { en: "Document name", ar: "اسم الوثيقة" },
  docType: { en: "Type", ar: "النوع" },
  docCv: { en: "CV / Resume", ar: "السيرة الذاتية" },
  docPassport: { en: "Passport", ar: "جواز السفر" },
  docTranscript: { en: "Transcript", ar: "كشف الدرجات" },
  docLetter: { en: "Recommendation letter", ar: "خطاب توصية" },
  docOther: { en: "Other", ar: "أخرى" },
  noDocsYet: { en: "No documents yet. Add your first one.", ar: "لا توجد وثائق. أضف أول وثيقة." },
  size: { en: "Size", ar: "الحجم" },

  totalOpportunities: { en: "Opportunities", ar: "فرصة" },
  countries: { en: "Countries", ar: "دولة" },
  scholarships: { en: "Scholarships", ar: "منحة" },
  migration: { en: "Migration programs", ar: "برنامج هجرة" },
  totalApplicants: { en: "Applicants worldwide", ar: "متقدّم حول العالم" },
  successStories: { en: "Success stories", ar: "قصة نجاح" },

  byType: { en: "By type", ar: "حسب النوع" },
  byField: { en: "By field of study", ar: "حسب التخصص" },
  byRegion: { en: "By region", ar: "حسب المنطقة" },
  byDegree: { en: "By degree level", ar: "حسب الدرجة العلمية" },

  premiumSoon: { en: "Premium — coming soon", ar: "الميزة المميزة — قريباً" },
  premiumNotice: { en: "Free version — premium features coming soon", ar: "النسخة المجانية — الميزات المميزة قريباً" },

  signIn: { en: "Sign in", ar: "تسجيل الدخول" },
  signUp: { en: "Sign up", ar: "إنشاء حساب" },
  guestMode: { en: "Guest mode", ar: "وضع الضيف" },
  guestNotice: { en: "You're browsing as a guest. Your saved items live on this device.", ar: "أنت تتصفح كضيف. عناصرك المحفوظة موجودة على هذا الجهاز." },
  comingSoon: { en: "Coming soon", ar: "قريباً" },

  chatTitle: { en: "ScholarBot", ar: "سكولاربوت" },
  chatSubtitle: { en: "Your bilingual scholarship & migration assistant", ar: "مساعدك الذكي للمنح والهجرة بلغتين" },
  chatInputPlaceholder: { en: "Ask anything about scholarships, visas, or applications...", ar: "اسأل عن أي شيء يخص المنح والتأشيرات والتقديم..." },
  send: { en: "Send", ar: "إرسال" },
  startConversation: { en: "Start a conversation. Try one of these:", ar: "ابدأ محادثة. جرّب واحداً من هذه:" },

  worldMapTitle: { en: "Explore the world of opportunity", ar: "استكشف عالم الفرص" },
  worldMapSubtitle: { en: "Pick a country to see what's available.", ar: "اختر دولة لاستكشاف الفرص المتاحة." },

  calendarTitle: { en: "Deadline calendar", ar: "تقويم المواعيد النهائية" },
  calendarSubtitle: { en: "Never miss an important date.", ar: "لا تفوّت أي موعد مهم." },

  resourcesTitle: { en: "Learning library", ar: "مكتبة التعلّم" },
  resourcesSubtitle: { en: "CV, interviews, visas, finance — everything you need.", ar: "السيرة الذاتية، المقابلات، التأشيرات، التمويل — كل ما تحتاجه." },
  readMin: { en: "min read", ar: "دقائق قراءة" },

  catCv: { en: "CV", ar: "السيرة الذاتية" },
  catInterview: { en: "Interviews", ar: "المقابلات" },
  catCountry: { en: "Country choice", ar: "اختيار الدولة" },
  catVisa: { en: "Visas", ar: "التأشيرات" },
  catLanguage: { en: "Languages", ar: "اللغات" },
  catFinance: { en: "Finance", ar: "التمويل" },

  yourInterests: { en: "Your interests", ar: "اهتماماتك" },
  interestsHint: { en: "Pick a few to power smarter recommendations.", ar: "اختر بعضها لتحصل على توصيات أذكى." },
  savedOpportunities: { en: "Saved opportunities", ar: "الفرص المحفوظة" },
  noSavedYet: { en: "Nothing saved yet — tap the bookmark on any opportunity.", ar: "لا توجد فرص محفوظة — انقر على الإشارة المرجعية في أي فرصة." },

  notificationsTitle: { en: "Your notifications", ar: "إشعاراتك" },
  notificationsSubtitle: { en: "Weekly highlights and deadline reminders.", ar: "أبرز الأخبار الأسبوعية وتذكيرات المواعيد النهائية." },
  notifNewFeatured: { en: "New featured opportunity", ar: "فرصة مميزة جديدة" },
  notifDeadlineSoon: { en: "Deadline approaching", ar: "موعد نهائي يقترب" },

  appearance: { en: "Language & appearance", ar: "اللغة والمظهر" },
  appVersion: { en: "App version", ar: "إصدار التطبيق" },
  free: { en: "Free", ar: "مجاني" },
  open: { en: "Open", ar: "فتح" },
  back: { en: "Back", ar: "عودة" },
  loading: { en: "Loading...", ar: "جارٍ التحميل..." },
  error: { en: "Something went wrong.", ar: "حدث خطأ ما." },

  difficultyLow: { en: "Approachable", ar: "متاحة" },
  difficultyMedium: { en: "Competitive", ar: "تنافسية" },
  difficultyHigh: { en: "Highly selective", ar: "انتقائية جداً" },

  chanceLow: { en: "Low", ar: "منخفضة" },
  chanceModerate: { en: "Moderate", ar: "متوسطة" },
  chanceHigh: { en: "High", ar: "عالية" },

  daysLeft: { en: "days left", ar: "يوم متبقي" },
  daysAgo: { en: "days ago", ar: "يوم سابق" },
  today: { en: "Today", ar: "اليوم" },

  footerAbout: {
    en: "Free, bilingual platform built to give every student a fair shot at world-class opportunities.",
    ar: "منصة مجانية ثنائية اللغة بُنيت لتعطي كل طالب فرصة عادلة في فرص عالمية المستوى.",
  },
  footerLinks: { en: "Quick links", ar: "روابط سريعة" },
  footerLearn: { en: "Learning hub", ar: "مركز التعلّم" },
} as const;

type StringKey = keyof typeof STRINGS;

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: StringKey) => string;
  dir: "ltr" | "rtl";
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    const stored = window.localStorage.getItem("sg_lang");
    if (stored === "ar" || stored === "en") return stored;
    return "en";
  });

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    window.localStorage.setItem("sg_lang", lang);
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang: setLangState,
      toggleLang: () => setLangState((l) => (l === "ar" ? "en" : "ar")),
      dir: lang === "ar" ? "rtl" : "ltr",
      t: (key) => {
        const entry = STRINGS[key] as { en: string; ar: string };
        return entry[lang];
      },
    }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useT() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useT must be used inside LanguageProvider");
  return ctx;
}

export function pickLocalized<T extends Record<string, unknown>>(
  obj: T | undefined,
  baseKey: string,
  lang: Lang,
): string {
  if (!obj) return "";
  if (lang === "ar") {
    const arKey = `${baseKey}Ar` as keyof T;
    const v = obj[arKey];
    if (typeof v === "string" && v.length > 0) return v;
  }
  const v = obj[baseKey as keyof T];
  return typeof v === "string" ? v : "";
}

export function pickLocalizedArray<T extends Record<string, unknown>>(
  obj: T | undefined,
  baseKey: string,
  lang: Lang,
): string[] {
  if (!obj) return [];
  if (lang === "ar") {
    const arKey = `${baseKey}Ar` as keyof T;
    const v = obj[arKey];
    if (Array.isArray(v) && v.length > 0) return v as string[];
  }
  const v = obj[baseKey as keyof T];
  return Array.isArray(v) ? (v as string[]) : [];
}

export function fundingLabel(funding: string, lang: Lang): string {
  const map: Record<string, [string, string]> = {
    full: ["Fully funded", "ممولة بالكامل"],
    partial: ["Partial", "جزئية"],
    tuition: ["Tuition only", "الرسوم فقط"],
    stipend: ["Stipend", "راتب"],
    visa: ["Visa", "تأشيرة"],
    work: ["Work permit", "تصريح عمل"],
  };
  const v = map[funding];
  if (!v) return funding;
  return lang === "ar" ? v[1] : v[0];
}

export function typeLabel(type: string, lang: Lang): string {
  if (type === "scholarship") return lang === "ar" ? "منحة دراسية" : "Scholarship";
  if (type === "migration") return lang === "ar" ? "هجرة" : "Migration";
  return type;
}

export function statusLabel(status: string, lang: Lang): string {
  const s = STRINGS.appStatus[lang] as Record<string, string>;
  return s[status] ?? status;
}
