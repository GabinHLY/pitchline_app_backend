import type { Express, Request, Response } from "express";
import { MatchesService } from "./matches.service";

export class MatchesController {
  constructor(private readonly service = new MatchesService()) {}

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
    const match = await this.service.getById(req.params.id, req.user.id);
    if (!match) {
      res.status(404).json({ message: "Match not found" });
      return;
    }
    res.json(match);
  };

  create = async (req: Request, res: Response) => {
    const {
      teamId,
      kickoffAt,
      opponentName,
      competition,
      homeAway,
      status,
      videoPath,
      videoStatus,
    } = req.body ?? {};

    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!teamId) {
      res.status(400).json({ message: "teamId is required" });
      return;
    }

    try {
      const created = await this.service.create(
        {
          teamId,
          kickoffAt,
          opponentName,
          competition,
          homeAway,
          status,
          videoPath,
          videoStatus,
        },
        req.user.id
      );
      res.status(201).json(created);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  };

  uploadVideo = async (req: Request & { file?: Express.Multer.File }, res: Response) => {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!req.file) {
      res.status(400).json({ message: "Aucun fichier reçu" });
      return;
    }

    const baseUrl = process.env.PUBLIC_API_URL ?? `${req.protocol}://${req.get("host")}`;
    const fileUrl = `${baseUrl}/uploads/videos/${req.file.filename}`;

    res.status(201).json({
      path: fileUrl,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  };

  remove = async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const deleted = await this.service.remove(req.params.id, req.user.id);
    if (!deleted) {
      res.status(404).json({ message: "Match not found" });
      return;
    }
    res.status(204).send();
  };
}
