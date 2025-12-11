import { Request, Response } from "express";
import { AuthService } from "./auth.service";

export class AuthController {
  constructor(private readonly service = new AuthService()) {}

  register = async (req: Request, res: Response) => {
    const { email, password, fullName } = req.body ?? {};
    if (!email || !password || !fullName) {
      res.status(400).json({ message: "email, password and fullName are required" });
      return;
    }

    try {
      const result = await this.service.register({ email, password, fullName });
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  };

  login = async (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ message: "email and password are required" });
      return;
    }

    try {
      const result = await this.service.login({ email, password });
      res.json(result);
    } catch (error) {
      res.status(401).json({ message: (error as Error).message });
    }
  };
}