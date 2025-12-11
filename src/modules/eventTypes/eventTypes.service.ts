import { eq } from "drizzle-orm";
import { db } from "../../db/clients";
import { eventTypes } from "../../db/schema/eventTypes";

export type CreateEventTypeInput = {
  code: string;
  label: string;
  category?: (typeof eventTypes.$inferInsert)["category"];
  isActive?: boolean;
};

export class EventTypesService {
  async list() {
    return db.select().from(eventTypes);
  }

  async getById(id: number) {
    const [row] = await db.select().from(eventTypes).where(eq(eventTypes.id, id));
    return row ?? null;
  }

  async create(input: CreateEventTypeInput) {
    const [created] = await db
      .insert(eventTypes)
      .values({
        code: input.code,
        label: input.label,
        category: input.category,
        isActive: input.isActive ?? true,
      })
      .returning();

    return created;
  }

  async remove(id: number) {
    const [deleted] = await db
      .delete(eventTypes)
      .where(eq(eventTypes.id, id))
      .returning({ id: eventTypes.id });

    return deleted ?? null;
  }
}
