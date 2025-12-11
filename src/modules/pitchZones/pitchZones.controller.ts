import { Request, Response } from "express";
import { PitchZonesService } from "./pitchZones.service";

export class PitchZonesController {
  constructor(private readonly service = new PitchZonesService()) {}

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
      res.status(404).json({ message: "Pitch zone not found" });
      return;
    }
    res.json(item);
  };

  create = async (req: Request, res: Response) => {
    const { code, label, xIndex, yIndex } = req.body ?? {};
    if (!code || !label || xIndex === undefined || yIndex === undefined) {
      res.status(400).json({ message: "code, label, xIndex and yIndex are required" });
      return;
    }

    const created = await this.service.create({ code, label, xIndex: Number(xIndex), yIndex: Number(yIndex) });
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
      res.status(404).json({ message: "Pitch zone not found" });
      return;
    }
    res.status(204).send();
  };
}
