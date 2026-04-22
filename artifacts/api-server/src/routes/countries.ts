import { Router, type IRouter } from "express";
import { db, countriesTable, opportunitiesTable } from "@workspace/db";
import { sql, eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/countries", async (_req, res) => {
  const countries = await db.select().from(countriesTable);
  const counts = await db
    .select({
      code: opportunitiesTable.countryCode,
      total: sql<number>`count(*)::int`,
      scholarships: sql<number>`sum(case when ${opportunitiesTable.type} = 'scholarship' then 1 else 0 end)::int`,
      migration: sql<number>`sum(case when ${opportunitiesTable.type} = 'migration' then 1 else 0 end)::int`,
    })
    .from(opportunitiesTable)
    .groupBy(opportunitiesTable.countryCode);
  const map = new Map(counts.map((c) => [c.code, c]));
  res.json(
    countries.map((c) => {
      const stat = map.get(c.code);
      return {
        code: c.code,
        name: c.name,
        nameAr: c.nameAr,
        count: stat?.total ?? 0,
        scholarshipCount: stat?.scholarships ?? 0,
        migrationCount: stat?.migration ?? 0,
        lat: c.lat,
        lng: c.lng,
        flag: c.flag ?? undefined,
      };
    }),
  );
});

export default router;
