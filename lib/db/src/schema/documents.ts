import { pgTable, text, integer, timestamp, serial } from "drizzle-orm/pg-core";

export const documentsTable = pgTable("user_documents", {
  id: serial("id").primaryKey(),
  clientId: text("client_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  notes: text("notes"),
  sizeKb: integer("size_kb").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DocumentRow = typeof documentsTable.$inferSelect;
