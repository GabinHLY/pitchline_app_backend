import { Request, Response } from "express";
import { TeamsService } from "./teams.service";

export class TeamsController {
	constructor(private readonly service = new TeamsService()) {}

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
		const team = await this.service.getById(req.params.id, req.user.id);
		if (!team) {
			res.status(404).json({ message: "Team not found" });
			return;
		}
		res.json(team);
	};

	create = async (req: Request, res: Response) => {
		const { name, category, clubName } = req.body ?? {};
		if (!req.user) {
			res.status(401).json({ message: "Unauthorized" });
			return;
		}
		if (!name) {
			res.status(400).json({ message: "name is required" });
			return;
		}

		try {
			const created = await this.service.create({ name, category, clubName }, req.user.id);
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
			res.status(404).json({ message: "Team not found" });
			return;
		}
		res.status(204).send();
	};
}
