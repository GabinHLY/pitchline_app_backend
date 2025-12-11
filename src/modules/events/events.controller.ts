import { Request, Response } from "express";
import { EventsService } from "./events.service";

export class EventsController {
  constructor(private readonly service = new EventsService()) {}

  list = async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const matchId = typeof req.query.matchId === "string" ? req.query.matchId : undefined;
    const result = await this.service.list(req.user.id, matchId);
    res.json(result);
  };

  getById = async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const event = await this.service.getById(req.params.id, req.user.id);
    if (!event) {
      res.status(404).json({ message: "Event not found" });
      return;
    }
    res.json(event);
  };

  create = async (req: Request, res: Response) => {
    const {
      matchId,
      eventTypeId,
      pitchZoneId,
      playerId,
      timestampSec,
      teamSide,
      comment,
    } = req.body ?? {};

    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!matchId || eventTypeId === undefined || timestampSec === undefined || !teamSide) {
      res.status(400).json({ message: "matchId, eventTypeId, timestampSec and teamSide are required" });
      return;
    }

    try {
      const created = await this.service.create({
        matchId,
        eventTypeId: Number(eventTypeId),
        pitchZoneId: pitchZoneId !== undefined ? Number(pitchZoneId) : null,
        playerId: playerId ?? null,
        timestampSec: Number(timestampSec),
        teamSide,
        comment,
      }, req.user.id);
      res.status(201).json(created);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  };

  remove = async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const deleted = await this.service.remove(req.params.id, req.user.id);
    if (!deleted) {
      res.status(404).json({ message: "Event not found" });
      return;
    }
    res.status(204).send();
  };
}
