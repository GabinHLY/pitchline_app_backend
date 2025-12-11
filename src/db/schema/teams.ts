// src/db/schema/teams.ts
import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const teams = pgTable(
  "teams",
  {
    id: uuid("id").notNull().primaryKey(),

    coachId: uuid("coach_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    name: varchar("name", { length: 255 }).notNull(),
    category: varchar("category", { length: 100 }), // U15, Senior...
    clubName: varchar("club_name", { length: 255 }),

    createdAt: timestamp("created_at", { withTimezone: false })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    coachIdx: index("idx_teams_coach").on(table.coachId),
  })
);
