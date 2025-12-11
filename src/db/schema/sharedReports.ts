// src/db/schema/sharedReports.ts
import {
  pgTable,
  uuid,
  varchar,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { matches } from "./matches";

export const sharedReports = pgTable(
  "shared_reports",
  {
    id: uuid("id").notNull().primaryKey(),

    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),

    publicToken: varchar("public_token", { length: 100 }).notNull(),

    expiresAt: timestamp("expires_at", { withTimezone: false }),
    isRevoked: boolean("is_revoked").notNull().default(false),

    createdAt: timestamp("created_at", { withTimezone: false })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    matchIdx: index("idx_reports_match").on(table.matchId),
    publicTokenUnique: uniqueIndex("uniq_shared_reports_token").on(
      table.publicToken
    ),
  })
);
