import { Request, Response } from "express";
import { PlayersService } from "./players.service";

export class PlayersController {
  constructor(private readonly service = new PlayersService()) {}

  list = async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const result = await this.service.list(req.user.id);
    res.json(result);
  };

  getById = async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const player = await this.service.getById(req.params.id, req.user.id);
    if (!player) {
      res.status(404).json({ message: "Player not found" });
      return;
    }
    res.json(player);
  };

  create = async (req: Request, res: Response) => {
    const { teamId, firstName, lastName, shirtNumber, position, isActive } = req.body ?? {};
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    if (!teamId || !firstName || !lastName) {
      res.status(400).json({ message: "teamId, firstName and lastName are required" });
      return;
    }

    try {
      const created = await this.service.create(
        {
          teamId,
          firstName,
          lastName,
          shirtNumber: shirtNumber ?? null,
          position: position ?? null,
          isActive,
        },
        req.user.id
      );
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
      res.status(404).json({ message: "Player not found" });
      return;
    }
    res.status(204).send();
  };
}
