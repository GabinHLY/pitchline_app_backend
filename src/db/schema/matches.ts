// src/db/schema/matches.ts
import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { teams } from "./teams";
import { users } from "./users";

export const matchStatusEnum = pgEnum("match_status", [
  "BROUILLON",
  "EN_ANALYSE",
  "ANALYSE_TERMINEE",
]);

export const videoStatusEnum = pgEnum("video_status", [
  "NONE",
  "UPLOADED",
  "PROCESSING",
  "READY",
]);

export const homeAwayEnum = pgEnum("home_away", ["HOME", "AWAY"]);

export const matches = pgTable(
  "matches",
  {
    id: uuid("id").notNull().primaryKey(),

    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),

    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    kickoffAt: timestamp("kickoff_at", { withTimezone: false }),
    opponentName: varchar("opponent_name", { length: 255 }),
    competition: varchar("competition", { length: 255 }),
    homeAway: homeAwayEnum("home_away"),

    status: matchStatusEnum("status").notNull().default("BROUILLON"),

    videoPath: varchar("video_path", { length: 500 }),
    videoStatus: videoStatusEnum("video_status")
      .notNull()
      .default("UPLOADED"),

    createdAt: timestamp("created_at", { withTimezone: false })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    teamDateIdx: index("idx_matches_team_date").on(
      table.teamId,
      table.kickoffAt
    ),
  })
);
