import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "../../db/clients";
import { matches } from "../../db/schema/matches";
import { teams } from "../../db/schema/teams";
import { users } from "../../db/schema/users";

export type CreateMatchInput = {
  teamId: string;
  kickoffAt?: string | Date | null;
  opponentName?: string | null;
  competition?: string | null;
  homeAway?: (typeof matches.$inferInsert)["homeAway"];
  status?: (typeof matches.$inferInsert)["status"];
  videoPath?: string | null;
  videoStatus?: (typeof matches.$inferInsert)["videoStatus"];
};

export class MatchesService {
  async list(userId: string) {
    const allowedTeams = db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.coachId, userId));

    return db.select().from(matches).where(inArray(matches.teamId, allowedTeams));
  }

  async getById(id: string, userId: string) {
    const [row] = await db
      .select({ match: matches })
      .from(matches)
      .innerJoin(teams, eq(matches.teamId, teams.id))
      .where(and(eq(matches.id, id), eq(teams.coachId, userId)));
    return row?.match ?? null;
  }

  async create(input: CreateMatchInput, userId: string) {
    const teamExists = await db
      .select({ id: teams.id })
      .from(teams)
      .where(and(eq(teams.id, input.teamId), eq(teams.coachId, userId)))
      .limit(1);
    if (!teamExists.length) {
      throw new Error("Team not found or not owned by user");
    }

    const userExists = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!userExists.length) {
      throw new Error("User not found");
    }

    const [created] = await db
      .insert(matches)
      .values({
        id: randomUUID(),
        teamId: input.teamId,
        createdBy: userId,
        kickoffAt: input.kickoffAt ? new Date(input.kickoffAt) : null,
        opponentName: input.opponentName ?? null,
        competition: input.competition ?? null,
        homeAway: input.homeAway,
        status: input.status,
        videoPath: input.videoPath ?? null,
        videoStatus: input.videoStatus,
      })
      .returning();

    return created;
  }

  async remove(id: string, userId: string) {
    const allowedTeams = db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.coachId, userId));

    const [deleted] = await db
      .delete(matches)
      .where(and(eq(matches.id, id), inArray(matches.teamId, allowedTeams)))
      .returning({ id: matches.id });

    return deleted ?? null;
  }
}
