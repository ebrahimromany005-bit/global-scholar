import { Router, type IRouter } from "express";
import { db, savedTable, opportunitiesTable } from "@workspace/db";
import { and, desc, eq, inArray } from "drizzle-orm";
import { SaveOpportunityBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/saved", async (req, res) => {
  const clientId = req.query.clientId as string | undefined;
  if (!clientId) {
    res.status(400).json({ error: "clientId required" });
    return;
  }
  const saved = await db
    .select()
    .from(savedTable)
    .where(eq(savedTable.clientId, clientId))
    .orderBy(desc(savedTable.createdAt));
  if (!saved.length) {
    res.json([]);
    return;
  }
  const ids = saved.map((s) => s.opportunityId);
  const rows = await db
    .select()
    .from(opportunitiesTable)
    .where(inArray(opportunitiesTable.id, ids));
  res.json(
    rows.map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      titleAr: r.titleAr,
      organization: r.organization ?? undefined,
      organizationAr: r.organizationAr ?? undefined,
      country: r.country,
      countryAr: r.countryAr ?? undefined,
      countryCode: r.countryCode,
      summary: r.summary,
      summaryAr: r.summaryAr,
      fundingType: r.fundingType,
      deadline: r.deadline,
      degreeLevel: r.degreeLevel,
      field: r.field,
      fieldAr: r.fieldAr ?? undefined,
      duration: r.duration ?? undefined,
      language: r.language ?? undefined,
      imageUrl: r.imageUrl ?? undefined,
      tags: r.tags ?? [],
      featured: r.featured ?? false,
      difficulty: r.difficulty ?? undefined,
    })),
  );
});

router.post("/saved", async (req, res) => {
  const body = SaveOpportunityBody.parse(req.body);
  await db
    .insert(savedTable)
    .values({ clientId: body.clientId, opportunityId: body.opportunityId })
    .onConflictDoNothing();
  res.status(201).json({ ok: true });
});

router.delete("/saved/:opportunityId", async (req, res) => {
  const clientId = req.query.clientId as string | undefined;
  if (!clientId) {
    res.status(400).json({ error: "clientId required" });
    return;
  }
  await db
    .delete(savedTable)
    .where(and(eq(savedTable.clientId, clientId), eq(savedTable.opportunityId, req.params.opportunityId)));
  res.status(204).end();
});

export default router;
