import { Router, type IRouter } from "express";
import { db, resourcesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function toRes(r: typeof resourcesTable.$inferSelect) {
  return {
    id: r.id,
    category: r.category,
    title: r.title,
    titleAr: r.titleAr,
    summary: r.summary,
    summaryAr: r.summaryAr,
    content: r.content ?? undefined,
    contentAr: r.contentAr ?? undefined,
    readMinutes: r.readMinutes ?? 5,
    imageUrl: r.imageUrl ?? undefined,
  };
}

router.get("/resources", async (req, res) => {
  const category = req.query.category as string | undefined;
  const rows = category
    ? await db.select().from(resourcesTable).where(eq(resourcesTable.category, category))
    : await db.select().from(resourcesTable);
  res.json(rows.map(toRes));
});

router.get("/resources/:id", async (req, res) => {
  const row = await db.select().from(resourcesTable).where(eq(resourcesTable.id, req.params.id)).limit(1);
  if (!row[0]) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toRes(row[0]));
});

export default router;
