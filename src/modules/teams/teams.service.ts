import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "../../db/clients";
import { teams } from "../../db/schema/teams";

export type CreateTeamInput = {
	name: string;
	category?: string | null;
	clubName?: string | null;
};

export class TeamsService {
	async list(userId: string) {
		return db.select().from(teams).where(eq(teams.coachId, userId));
	}

	async getById(id: string, userId: string) {
		const [team] = await db
			.select()
			.from(teams)
			.where(and(eq(teams.id, id), eq(teams.coachId, userId)));
		return team ?? null;
	}

	async create(input: CreateTeamInput, coachId: string) {
		const [created] = await db
			.insert(teams)
			.values({
				id: randomUUID(),
				coachId,
				name: input.name,
				category: input.category ?? null,
				clubName: input.clubName ?? null,
			})
			.returning();

		return created;
	}

	async remove(id: string, userId: string) {
		const [deleted] = await db
			.delete(teams)
			.where(and(eq(teams.id, id), eq(teams.coachId, userId)))
			.returning({ id: teams.id });

		return deleted ?? null;
	}
}
