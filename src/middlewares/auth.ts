import { NextFunction, Request, Response } from "express";
import type {} from "../types/express";
import jwt from "jsonwebtoken";

const { JWT_SECRET } = process.env;

if (!JWT_SECRET) {
  // Fail fast at startup if secret missing
  console.warn("JWT_SECRET is not set; auth will not work correctly.");
}

type TokenPayload = {
  userId: string;
  email: string;
};

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.header("authorization") ?? "";
  const [scheme, token] = header.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET ?? "") as TokenPayload;
    if (!decoded?.userId) {
      res.status(401).json({ message: "Invalid token" });
      return;
    }

    req.user = { id: decoded.userId, email: decoded.email };
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
}