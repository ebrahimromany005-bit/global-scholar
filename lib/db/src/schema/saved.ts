import { pgTable, text, timestamp, serial, uniqueIndex } from "drizzle-orm/pg-core";

export const savedTable = pgTable(
  "saved_opportunities",
  {
    id: serial("id").primaryKey(),
    clientId: text("client_id").notNull(),
    opportunityId: text("opportunity_id").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    uniq: uniqueIndex("saved_unique").on(t.clientId, t.opportunityId),
  }),
);

export type SavedRow = typeof savedTable.$inferSelect;
