import { Router, type IRouter } from "express";
import { db, opportunitiesTable, applicationsTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";

const router: IRouter = Router();

const REGION_BY_CODE: Record<string, { en: string; ar: string }> = {
  US: { en: "North America", ar: "أمريكا الشمالية" },
  CA: { en: "North America", ar: "أمريكا الشمالية" },
  GB: { en: "Europe", ar: "أوروبا" },
  DE: { en: "Europe", ar: "أوروبا" },
  FR: { en: "Europe", ar: "أوروبا" },
  NL: { en: "Europe", ar: "أوروبا" },
  SE: { en: "Europe", ar: "أوروبا" },
  CH: { en: "Europe", ar: "أوروبا" },
  IT: { en: "Europe", ar: "أوروبا" },
  ES: { en: "Europe", ar: "أوروبا" },
  AU: { en: "Oceania", ar: "أوقيانوسيا" },
  NZ: { en: "Oceania", ar: "أوقيانوسيا" },
  JP: { en: "Asia", ar: "آسيا" },
  KR: { en: "Asia", ar: "آسيا" },
  CN: { en: "Asia", ar: "آسيا" },
  SG: { en: "Asia", ar: "آسيا" },
  AE: { en: "Middle East", ar: "الشرق الأوسط" },
  SA: { en: "Middle East", ar: "الشرق الأوسط" },
  TR: { en: "Middle East", ar: "الشرق الأوسط" },
};

router.get("/stats/overview", async (_req, res) => {
  const [counts] = await db
    .select({
      total: sql<number>`count(*)::int`,
      scholarships: sql<number>`sum(case when ${opportunitiesTable.type} = 'scholarship' then 1 else 0 end)::int`,
      migration: sql<number>`sum(case when ${opportunitiesTable.type} = 'migration' then 1 else 0 end)::int`,
      countries: sql<number>`count(distinct ${opportunitiesTable.countryCode})::int`,
      applicants: sql<number>`coalesce(sum(${opportunitiesTable.applicantsCount}), 0)::int`,
    })
    .from(opportunitiesTable);
  const [appCount] = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(applicationsTable)
    .where(eq(applicationsTable.status, "accepted"));
  res.json({
    totalOpportunities: counts?.total ?? 0,
    totalCountries: counts?.countries ?? 0,
    totalScholarships: counts?.scholarships ?? 0,
    totalMigration: counts?.migration ?? 0,
    totalApplicants: counts?.applicants ?? 0,
    successStories: appCount?.c ?? 0,
  });
});

const FIELD_AR: Record<string, string> = {
  Engineering: "الهندسة",
  "Computer Science": "علوم الحاسوب",
  Medicine: "الطب",
  Business: "الأعمال",
  Arts: "الفنون",
  "Social Sciences": "العلوم الاجتماعية",
  Sciences: "العلوم",
  Law: "القانون",
  Education: "التعليم",
  Agriculture: "الزراعة",
  Other: "أخرى",
};

const TYPE_AR: Record<string, string> = {
  scholarship: "منح دراسية",
  migration: "برامج هجرة",
};

const DEGREE_AR: Record<string, string> = {
  Bachelor: "بكالوريوس",
  Master: "ماجستير",
  PhD: "دكتوراه",
  Diploma: "دبلوم",
  Certificate: "شهادة",
  Migration: "هجرة",
  "Work Visa": "تأشيرة عمل",
  Any: "متعدد",
};

router.get("/stats/breakdown", async (_req, res) => {
  const byType = await db
    .select({
      label: opportunitiesTable.type,
      count: sql<number>`count(*)::int`,
    })
    .from(opportunitiesTable)
    .groupBy(opportunitiesTable.type);
  const byField = await db
    .select({
      label: opportunitiesTable.field,
      count: sql<number>`count(*)::int`,
    })
    .from(opportunitiesTable)
    .groupBy(opportunitiesTable.field);
  const byDegree = await db
    .select({
      label: opportunitiesTable.degreeLevel,
      count: sql<number>`count(*)::int`,
    })
    .from(opportunitiesTable)
    .groupBy(opportunitiesTable.degreeLevel);
  const byCountry = await db
    .select({
      label: opportunitiesTable.countryCode,
      count: sql<number>`count(*)::int`,
    })
    .from(opportunitiesTable)
    .groupBy(opportunitiesTable.countryCode);

  const regionAgg = new Map<string, { en: string; ar: string; count: number }>();
  for (const row of byCountry) {
    const region = REGION_BY_CODE[row.label] ?? { en: "Other", ar: "أخرى" };
    const key = region.en;
    const cur = regionAgg.get(key) ?? { en: region.en, ar: region.ar, count: 0 };
    cur.count += row.count;
    regionAgg.set(key, cur);
  }

  res.json({
    byType: byType.map((x) => ({
      label: x.label,
      labelAr: TYPE_AR[x.label] ?? x.label,
      count: x.count,
    })),
    byField: byField.map((x) => ({
      label: x.label,
      labelAr: FIELD_AR[x.label] ?? x.label,
      count: x.count,
    })),
    byRegion: Array.from(regionAgg.values()).map((x) => ({
      label: x.en,
      labelAr: x.ar,
      count: x.count,
    })),
    byDegreeLevel: byDegree.map((x) => ({
      label: x.label,
      labelAr: DEGREE_AR[x.label] ?? x.label,
      count: x.count,
    })),
  });
});

export default router;
