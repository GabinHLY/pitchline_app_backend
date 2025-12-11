// src/db/schema/eventTypes.ts
import {
  pgTable,
  serial,
  varchar,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";

export const eventCategoryEnum = pgEnum("event_category", [
  "OFFENSE",
  "DEFENSE",
  "TRANSITION",
]);

export const eventTypes = pgTable("event_types", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(), // SHOT, RECOVERY...
  label: varchar("label", { length: 100 }).notNull(),
  category: eventCategoryEnum("category"),
  isActive: boolean("is_active").notNull().default(true),
});
