import { Request, Response } from "express";
import { UsersService } from "./users.service";

export class UsersController {
	constructor(private readonly service = new UsersService()) {}

	list = async (_req: Request, res: Response) => {
		const result = await this.service.list();
		res.json(result);
	};

	getById = async (req: Request, res: Response) => {
		const user = await this.service.getById(req.params.id);
		if (!user) {
			res.status(404).json({ message: "User not found" });
			return;
		}
		res.json(user);
	};

	create = async (req: Request, res: Response) => {
		const { email, passwordHash, fullName } = req.body ?? {};
		if (!email || !passwordHash || !fullName) {
			res.status(400).json({ message: "email, passwordHash and fullName are required" });
			return;
		}

		const created = await this.service.create({ email, passwordHash, fullName });
		res.status(201).json(created);
	};

	remove = async (req: Request, res: Response) => {
		const deleted = await this.service.remove(req.params.id);
		if (!deleted) {
			res.status(404).json({ message: "User not found" });
			return;
		}
		res.status(204).send();
	};
}
