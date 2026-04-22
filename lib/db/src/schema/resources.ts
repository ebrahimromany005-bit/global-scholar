import { pgTable, text, integer } from "drizzle-orm/pg-core";

export const resourcesTable = pgTable("resources", {
  id: text("id").primaryKey(),
  category: text("category").notNull(),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull(),
  summary: text("summary").notNull(),
  summaryAr: text("summary_ar").notNull(),
  content: text("content"),
  contentAr: text("content_ar"),
  readMinutes: integer("read_minutes").default(5),
  imageUrl: text("image_url"),
});

export type ResourceRow = typeof resourcesTable.$inferSelect;
