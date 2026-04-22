import { pgTable, text, real } from "drizzle-orm/pg-core";

export const countriesTable = pgTable("countries", {
  code: text("code").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  flag: text("flag"),
});

export type CountryRow = typeof countriesTable.$inferSelect;
