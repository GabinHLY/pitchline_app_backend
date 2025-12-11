import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "../../db/clients";
import { players } from "../../db/schema/players";
import { teams } from "../../db/schema/teams";

export type CreatePlayerInput = {
  teamId: string;
  firstName: string;
  lastName: string;
  shirtNumber?: number | null;
  position?: string | null;
  isActive?: boolean;
};

export class PlayersService {
  async list(userId: string) {
    const allowedTeams = db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.coachId, userId));

    return db.select().from(players).where(inArray(players.teamId, allowedTeams));
  }

  async getById(id: string, userId: string) {
    const [row] = await db
      .select({ player: players })
      .from(players)
      .innerJoin(teams, eq(players.teamId, teams.id))
      .where(and(eq(players.id, id), eq(teams.coachId, userId)));
    return row?.player ?? null;
  }

  async create(input: CreatePlayerInput, userId: string) {
    const team = await db
      .select({ id: teams.id })
      .from(teams)
      .where(and(eq(teams.id, input.teamId), eq(teams.coachId, userId)))
      .limit(1);
    if (!team.length) {
      throw new Error("Team not found or not owned by user");
    }

    const [created] = await db
      .insert(players)
      .values({
        id: randomUUID(),
        teamId: input.teamId,
        firstName: input.firstName,
        lastName: input.lastName,
        shirtNumber: input.shirtNumber ?? null,
        position: input.position ?? null,
        isActive: input.isActive ?? true,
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
      .delete(players)
      .where(and(eq(players.id, id), inArray(players.teamId, allowedTeams)))
      .returning({ id: players.id });

    return deleted ?? null;
  }
}
