import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "../../db/clients";
import { events } from "../../db/schema/events";
import { matches } from "../../db/schema/matches";
import { eventTypes } from "../../db/schema/eventTypes";
import { pitchZones } from "../../db/schema/pitchZones";
import { players } from "../../db/schema/players";
import { teams } from "../../db/schema/teams";

export type CreateEventInput = {
  matchId: string;
  eventTypeId: number;
  pitchZoneId?: number | null;
  playerId?: string | null;
  timestampSec: number;
  teamSide: (typeof events.$inferInsert)["teamSide"];
  comment?: string | null;
};

export class EventsService {
  async list(userId: string, matchId?: string) {
    const allowedTeams = db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.coachId, userId));

    const allowedMatches = db
      .select({ id: matches.id })
      .from(matches)
      .where(inArray(matches.teamId, allowedTeams));

    const baseWhere = inArray(events.matchId, allowedMatches);
    if (matchId) {
      return db.select().from(events).where(and(baseWhere, eq(events.matchId, matchId)));
    }

    return db.select().from(events).where(baseWhere);
  }

  async getById(id: string, userId: string) {
    const [row] = await db
      .select({ event: events })
      .from(events)
      .innerJoin(matches, eq(events.matchId, matches.id))
      .innerJoin(teams, eq(matches.teamId, teams.id))
      .where(and(eq(events.id, id), eq(teams.coachId, userId)));
    return row?.event ?? null;
  }

  async create(input: CreateEventInput, userId: string) {
    const matchExists = await db
      .select({ id: matches.id, teamId: matches.teamId })
      .from(matches)
      .innerJoin(teams, eq(matches.teamId, teams.id))
      .where(and(eq(matches.id, input.matchId), eq(teams.coachId, userId)))
      .limit(1);
    if (!matchExists.length) {
      throw new Error("Match not found or not owned by user");
    }

    const eventTypeExists = await db
      .select({ id: eventTypes.id })
      .from(eventTypes)
      .where(eq(eventTypes.id, input.eventTypeId))
      .limit(1);
    if (!eventTypeExists.length) {
      throw new Error("Event type not found");
    }

    if (input.pitchZoneId) {
      const zoneExists = await db
        .select({ id: pitchZones.id })
        .from(pitchZones)
        .where(eq(pitchZones.id, input.pitchZoneId))
        .limit(1);
      if (!zoneExists.length) {
        throw new Error("Pitch zone not found");
      }
    }

    if (input.playerId) {
      const playerExists = await db
        .select({ id: players.id })
        .from(players)
        .innerJoin(teams, eq(players.teamId, teams.id))
        .where(and(eq(players.id, input.playerId), eq(teams.coachId, userId)))
        .limit(1);
      if (!playerExists.length) {
        throw new Error("Player not found or not owned by user");
      }
    }

    const [created] = await db
      .insert(events)
      .values({
        id: randomUUID(),
        matchId: input.matchId,
        eventTypeId: input.eventTypeId,
        pitchZoneId: input.pitchZoneId ?? null,
        playerId: input.playerId ?? null,
        timestampSec: input.timestampSec,
        teamSide: input.teamSide,
        comment: input.comment ?? null,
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
      .delete(events)
      .where(and(eq(events.id, id), inArray(events.matchId, allowedMatches)))
      .returning({ id: events.id });

    return deleted ?? null;
  }
}
