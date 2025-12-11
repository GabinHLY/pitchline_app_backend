// src/db/schema/pitchZones.ts
import { pgTable, serial, varchar, smallint } from "drizzle-orm/pg-core";

export const pitchZones = pgTable("pitch_zones", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),   // DEF_LEFT...
  label: varchar("label", { length: 100 }).notNull(),
  xIndex: smallint("x_index").notNull(),  // 0..2
  yIndex: smallint("y_index").notNull(),  // 0..2
});
