import { Request, Response } from "express";
import { EventTypesService } from "./eventTypes.service";

export class EventTypesController {
  constructor(private readonly service = new EventTypesService()) {}

  list = async (_req: Request, res: Response) => {
    const result = await this.service.list();
    res.json(result);
  };

  getById = async (req: Request, res: Response) => {
    const id = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "Invalid id" });
      return;
    }
    const item = await this.service.getById(id);
    if (!item) {
      res.status(404).json({ message: "Event type not found" });
      return;
    }
    res.json(item);
  };

  create = async (req: Request, res: Response) => {
    const { code, label, category, isActive } = req.body ?? {};
    if (!code || !label) {
      res.status(400).json({ message: "code and label are required" });
      return;
    }

    const created = await this.service.create({ code, label, category, isActive });
    res.status(201).json(created);
  };

  remove = async (req: Request, res: Response) => {
    const id = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: "Invalid id" });
      return;
    }

    const deleted = await this.service.remove(id);
    if (!deleted) {
      res.status(404).json({ message: "Event type not found" });
      return;
    }
    res.status(204).send();
  };
}
