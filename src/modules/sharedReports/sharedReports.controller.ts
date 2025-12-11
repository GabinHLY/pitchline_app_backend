import { Request, Response } from "express";
import { SharedReportsService } from "./sharedReports.service";

export class SharedReportsController {
  constructor(private readonly service = new SharedReportsService()) {}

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
    const report = await this.service.getById(req.params.id, req.user.id);
    if (!report) {
      res.status(404).json({ message: "Shared report not found" });
      return;
    }
    res.json(report);
  };

  create = async (req: Request, res: Response) => {
    const { matchId, publicToken, expiresAt, isRevoked } = req.body ?? {};
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    if (!matchId) {
      res.status(400).json({ message: "matchId is required" });
      return;
    }

    try {
      const created = await this.service.create({
        matchId,
        publicToken,
        expiresAt,
        isRevoked,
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
      res.status(404).json({ message: "Shared report not found" });
      return;
    }
    res.status(204).send();
  };
}
