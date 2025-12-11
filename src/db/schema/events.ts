// src/db/schema/events.ts
import {
  pgTable,
  uuid,
  integer,
  text,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { matches } from "./matches";
import { eventTypes } from "./eventTypes";
import { pitchZones } from "./pitchZones";
import { players } from "./players";

export const teamSideEnum = pgEnum("team_side", ["US", "OPPONENT"]);

export const events = pgTable(
  "events",
  {
    id: uuid("id").notNull().primaryKey(),

    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),

    eventTypeId: integer("event_type_id")
      .notNull()
      .references(() => eventTypes.id),

    pitchZoneId: integer("pitch_zone_id").references(() => pitchZones.id),

    playerId: uuid("player_id").references(() => players.id, {
      onDelete: "set null",
    }),

    timestampSec: integer("timestamp_sec").notNull(),
    teamSide: teamSideEnum("team_side").notNull(),
    comment: text("comment"),

    createdAt: timestamp("created_at", { withTimezone: false })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    matchIdx: index("idx_events_match").on(table.matchId),
    playerIdx: index("idx_events_player").on(table.playerId),
    matchTimeIdx: index("idx_events_match_time").on(
      table.matchId,
      table.timestampSec
    ),
  })
);
