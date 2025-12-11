import { eq } from "drizzle-orm";
import { db } from "../../db/clients";
import { pitchZones } from "../../db/schema/pitchZones";

export type CreatePitchZoneInput = {
  code: string;
  label: string;
  xIndex: number;
  yIndex: number;
};

export class PitchZonesService {
  async list() {
    return db.select().from(pitchZones);
  }

  async getById(id: number) {
    const [row] = await db.select().from(pitchZones).where(eq(pitchZones.id, id));
    return row ?? null;
  }

  async create(input: CreatePitchZoneInput) {
    const [created] = await db
      .insert(pitchZones)
      .values({
        code: input.code,
        label: input.label,
        xIndex: input.xIndex,
        yIndex: input.yIndex,
      })
      .returning();

    return created;
  }

  async remove(id: number) {
    const [deleted] = await db
      .delete(pitchZones)
      .where(eq(pitchZones.id, id))
      .returning({ id: pitchZones.id });

    return deleted ?? null;
  }
}
