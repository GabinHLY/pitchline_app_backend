import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "../../db/clients";
import { sharedReports } from "../../db/schema/sharedReports";
import { matches } from "../../db/schema/matches";
import { teams } from "../../db/schema/teams";

export type CreateSharedReportInput = {
  matchId: string;
  publicToken?: string;
  expiresAt?: string | Date | null;
  isRevoked?: boolean;
};

export class SharedReportsService {
  async list(userId: string) {
    const allowedTeams = db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.coachId, userId));

    const allowedMatches = db
      .select({ id: matches.id })
      .from(matches)
      .where(inArray(matches.teamId, allowedTeams));

    return db.select().from(sharedReports).where(inArray(sharedReports.matchId, allowedMatches));
  }

  async getById(id: string, userId: string) {
    const [row] = await db
      .select({ report: sharedReports })
      .from(sharedReports)
      .innerJoin(matches, eq(sharedReports.matchId, matches.id))
      .innerJoin(teams, eq(matches.teamId, teams.id))
      .where(and(eq(sharedReports.id, id), eq(teams.coachId, userId)));
    return row?.report ?? null;
  }

  async create(input: CreateSharedReportInput, userId: string) {
    const matchExists = await db
      .select({ id: matches.id })
      .from(matches)
      .innerJoin(teams, eq(matches.teamId, teams.id))
      .where(and(eq(matches.id, input.matchId), eq(teams.coachId, userId)))
      .limit(1);
    if (!matchExists.length) {
      throw new Error("Match not found or not owned by user");
    }

    const [created] = await db
      .insert(sharedReports)
      .values({
        id: randomUUID(),
        matchId: input.matchId,
        publicToken: input.publicToken ?? randomUUID(),
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
        isRevoked: input.isRevoked ?? false,
      })
      .returning();

    return created;
  }

  async remove(id: string, userId: string) {
    const allowedTeams = db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.coachId, userId));

    const allowedMatches = db
      .select({ id: matches.id })
      .from(matches)
      .where(inArray(matches.teamId, allowedTeams));

    const [deleted] = await db
      .delete(sharedReports)
      .where(and(eq(sharedReports.id, id), inArray(sharedReports.matchId, allowedMatches)))
      .returning({ id: sharedReports.id });

    return deleted ?? null;
  }
}
