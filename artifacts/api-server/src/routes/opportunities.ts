import { Router, type IRouter } from "express";
import { db, opportunitiesTable } from "@workspace/db";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";

const router: IRouter = Router();

function rowToOpportunity(row: typeof opportunitiesTable.$inferSelect) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    titleAr: row.titleAr,
    organization: row.organization ?? undefined,
    organizationAr: row.organizationAr ?? undefined,
    country: row.country,
    countryAr: row.countryAr ?? undefined,
    countryCode: row.countryCode,
    summary: row.summary,
    summaryAr: row.summaryAr,
    fundingType: row.fundingType,
    deadline: row.deadline,
    degreeLevel: row.degreeLevel,
    field: row.field,
    fieldAr: row.fieldAr ?? undefined,
    duration: row.duration ?? undefined,
    language: row.language ?? undefined,
    imageUrl: row.imageUrl ?? undefined,
    tags: row.tags ?? [],
    featured: row.featured ?? false,
    difficulty: row.difficulty ?? undefined,
  };
}

function rowToDetail(row: typeof opportunitiesTable.$inferSelect) {
  return {
    ...rowToOpportunity(row),
    description: row.description ?? undefined,
    descriptionAr: row.descriptionAr ?? undefined,
    eligibility: row.eligibility ?? [],
    eligibilityAr: row.eligibilityAr ?? [],
    benefits: row.benefits ?? [],
    benefitsAr: row.benefitsAr ?? [],
    requiredDocuments: row.requiredDocuments ?? [],
    applicationSteps: row.applicationSteps ?? [],
    applicationStepsAr: row.applicationStepsAr ?? [],
    officialUrl: row.officialUrl ?? undefined,
    applicantsCount: row.applicantsCount ?? 0,
    acceptanceRate: row.acceptanceRate ?? 0,
  };
}

router.get("/opportunities", async (req, res) => {
  const q = (req.query.q as string | undefined)?.trim();
  const type = req.query.type as string | undefined;
  const country = req.query.country as string | undefined;
  const field = req.query.field as string | undefined;
  const degreeLevel = req.query.degreeLevel as string | undefined;
  const fundingType = req.query.fundingType as string | undefined;
  const language = req.query.language as string | undefined;
  const sort = (req.query.sort as string | undefined) ?? "recent";
  const limit = Math.min(Number(req.query.limit ?? 20), 100);
  const offset = Number(req.query.offset ?? 0);

  const conds = [] as ReturnType<typeof eq>[];
  if (type && type !== "all") conds.push(eq(opportunitiesTable.type, type));
  if (country) conds.push(eq(opportunitiesTable.countryCode, country.toUpperCase()));
  if (field) conds.push(eq(opportunitiesTable.field, field));
  if (degreeLevel) conds.push(eq(opportunitiesTable.degreeLevel, degreeLevel));
  if (fundingType) conds.push(eq(opportunitiesTable.fundingType, fundingType));
  if (language) conds.push(eq(opportunitiesTable.language, language));
  if (q) {
    conds.push(
      or(
        ilike(opportunitiesTable.title, `%${q}%`),
        ilike(opportunitiesTable.titleAr, `%${q}%`),
        ilike(opportunitiesTable.summary, `%${q}%`),
        ilike(opportunitiesTable.summaryAr, `%${q}%`),
        ilike(opportunitiesTable.country, `%${q}%`),
        ilike(opportunitiesTable.field, `%${q}%`),
      )!,
    );
  }

  const where = conds.length ? and(...conds) : undefined;

  const orderBy =
    sort === "deadline"
      ? opportunitiesTable.deadline
      : sort === "popular"
        ? desc(opportunitiesTable.views)
        : desc(opportunitiesTable.createdAt);

  const rows = await db
    .select()
    .from(opportunitiesTable)
    .where(where)
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  const totalRows = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(opportunitiesTable)
    .where(where);

  res.json({
    items: rows.map(rowToOpportunity),
    total: totalRows[0]?.c ?? 0,
  });
});

router.get("/opportunities/featured", async (_req, res) => {
  const rows = await db
    .select()
    .from(opportunitiesTable)
    .where(eq(opportunitiesTable.featured, true))
    .limit(8);
  res.json(rows.map(rowToOpportunity));
});

router.get("/opportunities/recommended", async (req, res) => {
  const interests = (req.query.interests as string | undefined)?.toLowerCase().split(",").filter(Boolean) ?? [];
  let rows = await db.select().from(opportunitiesTable).limit(50);
  if (interests.length) {
    const scored = rows.map((r) => {
      const hay = `${r.field} ${r.country} ${r.countryCode} ${(r.tags ?? []).join(" ")}`.toLowerCase();
      const score = interests.reduce((s, i) => s + (hay.includes(i) ? 1 : 0), 0);
      return { r, score };
    });
    scored.sort((a, b) => b.score - a.score);
    rows = scored.slice(0, 8).map((s) => s.r);
  } else {
    rows = rows.slice(0, 8);
  }
  res.json(rows.map(rowToOpportunity));
});

router.get("/opportunities/trending", async (_req, res) => {
  const rows = await db
    .select()
    .from(opportunitiesTable)
    .orderBy(desc(opportunitiesTable.views))
    .limit(8);
  res.json(rows.map(rowToOpportunity));
});

router.get("/opportunities/deadlines", async (_req, res) => {
  const rows = await db
    .select()
    .from(opportunitiesTable)
    .orderBy(opportunitiesTable.deadline)
    .limit(20);
  res.json(
    rows.map((r) => ({
      opportunityId: r.id,
      title: r.title,
      titleAr: r.titleAr,
      deadline: r.deadline,
      country: r.country,
      countryCode: r.countryCode,
      type: r.type,
    })),
  );
});

router.get("/opportunities/:id", async (req, res) => {
  const row = await db
    .select()
    .from(opportunitiesTable)
    .where(eq(opportunitiesTable.id, req.params.id))
    .limit(1);
  if (!row[0]) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  await db
    .update(opportunitiesTable)
    .set({ views: (row[0].views ?? 0) + 1 })
    .where(eq(opportunitiesTable.id, req.params.id));
  res.json(rowToDetail(row[0]));
});

router.get("/opportunities/:id/admission-chance", async (req, res) => {
  const row = await db
    .select()
    .from(opportunitiesTable)
    .where(eq(opportunitiesTable.id, req.params.id))
    .limit(1);
  if (!row[0]) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const r = row[0];
  const base = (r.acceptanceRate ?? 0.2) * 100;
  const diffAdj = r.difficulty === "low" ? 15 : r.difficulty === "high" ? -15 : 0;
  const score = Math.max(5, Math.min(95, Math.round(base + diffAdj)));
  const level = score >= 60 ? "high" : score >= 30 ? "moderate" : "low";
  res.json({
    score,
    level,
    factors: [
      r.difficulty === "high"
        ? "Highly competitive program"
        : r.difficulty === "low"
          ? "Accessible eligibility criteria"
          : "Moderate competition",
      `Acceptance rate around ${Math.round((r.acceptanceRate ?? 0.2) * 100)}%`,
      `${r.applicantsCount ?? 0} recent applicants`,
    ],
  });
});

export default router;
