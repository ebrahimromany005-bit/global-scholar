import { Router, type IRouter } from "express";
import { db, documentsTable } from "@workspace/db";
import { and, desc, eq } from "drizzle-orm";
import { CreateDocumentBody } from "@workspace/api-zod";

const router: IRouter = Router();

function toDoc(r: typeof documentsTable.$inferSelect) {
  return {
    id: String(r.id),
    clientId: r.clientId,
    name: r.name,
    type: r.type,
    notes: r.notes ?? undefined,
    sizeKb: r.sizeKb ?? 0,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/documents", async (req, res) => {
  const clientId = req.query.clientId as string | undefined;
  if (!clientId) {
    res.status(400).json({ error: "clientId required" });
    return;
  }
  const rows = await db
    .select()
    .from(documentsTable)
    .where(eq(documentsTable.clientId, clientId))
    .orderBy(desc(documentsTable.createdAt));
  res.json(rows.map(toDoc));
});

router.post("/documents", async (req, res) => {
  const body = CreateDocumentBody.parse(req.body);
  const [row] = await db
    .insert(documentsTable)
    .values({
      clientId: body.clientId,
      name: body.name,
      type: body.type,
      notes: body.notes ?? null,
      sizeKb: body.sizeKb ?? 0,
    })
    .returning();
  res.status(201).json(toDoc(row));
});

router.delete("/documents/:id", async (req, res) => {
  const id = Number(req.params.id);
  const clientId = req.query.clientId as string | undefined;
  if (!clientId) {
    res.status(400).json({ error: "clientId required" });
    return;
  }
  await db
    .delete(documentsTable)
    .where(and(eq(documentsTable.id, id), eq(documentsTable.clientId, clientId)));
  res.status(204).end();
});

export default router;
