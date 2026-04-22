import { Router, type IRouter } from "express";
import { db, applicationsTable, opportunitiesTable } from "@workspace/db";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  CreateApplicationBody,
  UpdateApplicationBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function enrich(row: typeof applicationsTable.$inferSelect) {
  const opp = await db
    .select()
    .from(opportunitiesTable)
    .where(eq(opportunitiesTable.id, row.opportunityId))
    .limit(1);
  const o = opp[0];
  return {
    id: String(row.id),
    clientId: row.clientId,
    opportunityId: row.opportunityId,
    opportunityTitle: o?.title,
    opportunityTitleAr: o?.titleAr,
    country: o?.country,
    type: o?.type,
    status: row.status,
    progress: row.progress ?? 0,
    notes: row.notes ?? undefined,
    deadline: o?.deadline,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

router.get("/applications", async (req, res) => {
  const clientId = req.query.clientId as string | undefined;
  if (!clientId) {
    res.status(400).json({ error: "clientId required" });
    return;
  }
  const rows = await db
    .select()
    .from(applicationsTable)
    .where(eq(applicationsTable.clientId, clientId))
    .orderBy(desc(applicationsTable.updatedAt));
  res.json(await Promise.all(rows.map(enrich)));
});

router.post("/applications", async (req, res) => {
  const body = CreateApplicationBody.parse(req.body);
  const [row] = await db
    .insert(applicationsTable)
    .values({
      clientId: body.clientId,
      opportunityId: body.opportunityId,
      status: body.status,
      notes: body.notes ?? null,
      progress: body.status === "interested" ? 10 : body.status === "preparing" ? 35 : body.status === "submitted" ? 60 : body.status === "interview" ? 80 : body.status === "accepted" ? 100 : 0,
    })
    .returning();
  res.status(201).json(await enrich(row));
});

router.patch("/applications/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateApplicationBody.parse(req.body);
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.status !== undefined) updates.status = body.status;
  if (body.progress !== undefined) updates.progress = body.progress;
  if (body.notes !== undefined) updates.notes = body.notes;
  const [row] = await db
    .update(applicationsTable)
    .set(updates)
    .where(and(eq(applicationsTable.id, id), eq(applicationsTable.clientId, body.clientId)))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(await enrich(row));
});

router.delete("/applications/:id", async (req, res) => {
  const id = Number(req.params.id);
  const clientId = req.query.clientId as string | undefined;
  if (!clientId) {
    res.status(400).json({ error: "clientId required" });
    return;
  }
  await db
    .delete(applicationsTable)
    .where(and(eq(applicationsTable.id, id), eq(applicationsTable.clientId, clientId)));
  res.status(204).end();
});

router.get("/applications/summary", async (req, res) => {
  const clientId = req.query.clientId as string | undefined;
  if (!clientId) {
    res.status(400).json({ error: "clientId required" });
    return;
  }
  const rows = await db
    .select()
    .from(applicationsTable)
    .where(eq(applicationsTable.clientId, clientId));
  const byStatus = new Map<string, number>();
  for (const r of rows) byStatus.set(r.status, (byStatus.get(r.status) ?? 0) + 1);
  const upcoming = await Promise.all(rows.slice(0, 5).map(enrich));
  res.json({
    total: rows.length,
    byStatus: Array.from(byStatus.entries()).map(([status, count]) => ({ status, count })),
    upcomingDeadlines: upcoming,
  });
});

export default router;
