import { pgTable, text, integer, timestamp, serial } from "drizzle-orm/pg-core";

export const applicationsTable = pgTable("applications", {
  id: serial("id").primaryKey(),
  clientId: text("client_id").notNull(),
  opportunityId: text("opportunity_id").notNull(),
  status: text("status").notNull().default("interested"),
  progress: integer("progress").default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type ApplicationRow = typeof applicationsTable.$inferSelect;
