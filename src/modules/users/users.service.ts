import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../../db/clients";
import { users } from "../../db/schema/users";

export type CreateUserInput = {
	email: string;
	passwordHash: string;
	fullName: string;
};

export class UsersService {
	async list() {
		return db.select().from(users);
	}

	async getById(id: string) {
		const [user] = await db.select().from(users).where(eq(users.id, id));
		return user ?? null;
	}

	async create(input: CreateUserInput) {
		const [created] = await db
			.insert(users)
			.values({
				id: randomUUID(),
				email: input.email,
				passwordHash: input.passwordHash,
				fullName: input.fullName,
			})
			.returning();

		return created;
	}

	async remove(id: string) {
		const [deleted] = await db
			.delete(users)
			.where(eq(users.id, id))
			.returning({ id: users.id });

		return deleted ?? null;
	}
}
