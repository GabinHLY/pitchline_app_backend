// src/db/schema/players.ts
import {
  pgTable,
  uuid,
  varchar,
  integer,
  boolean,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { teams } from "./teams";

export const players = pgTable(
  "players",
  {
    id: uuid("id").notNull().primaryKey(),

    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),

    firstName: varchar("first_name", { length: 100 }).notNull(),
    lastName: varchar("last_name", { length: 100 }).notNull(),
    shirtNumber: integer("shirt_number"),
    position: varchar("position", { length: 50 }), // DC, MC, etc.

    isActive: boolean("is_active").notNull().default(true),

    createdAt: timestamp("created_at", { withTimezone: false })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    teamIdx: index("idx_players_team").on(table.teamId),
  })
);
