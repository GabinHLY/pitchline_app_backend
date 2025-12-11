import fs from "node:fs";
import path from "node:path";
import express, { NextFunction, Request, Response } from "express";
import { requireAuth } from "./middlewares/auth";
import authRoutes from "./modules/auth/auth.routes";
import eventTypesRoutes from "./modules/eventTypes/eventTypes.routes";
import eventsRoutes from "./modules/events/events.routes";
import matchesRoutes from "./modules/matches/matches.routes";
import pitchZonesRoutes from "./modules/pitchZones/pitchZones.routes";
import playersRoutes from "./modules/players/players.routes";
import sharedReportsRoutes from "./modules/sharedReports/sharedReports.routes";
import aiRoutes from "./modules/ai/ai.routes";
import teamsRoutes from "./modules/teams/teams.routes";
import usersRoutes from "./modules/users/users.routes";

export const app = express();

app.use(express.json());

const uploadsRoot = path.join(process.cwd(), "uploads");
fs.mkdirSync(uploadsRoot, { recursive: true });
app.use("/uploads", express.static(uploadsRoot));

// CORS simple pour le front en dev (port 3001)
app.use((req, res, next) => {
	res.header("Access-Control-Allow-Origin", "http://localhost:3001");
	res.header("Access-Control-Allow-Credentials", "true");
	res.header(
		"Access-Control-Allow-Headers",
		"Origin, X-Requested-With, Content-Type, Accept, Authorization"
	);
	res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
	if (req.method === "OPTIONS") {
		return res.sendStatus(200);
	}
	next();
});

app.get("/health", (_req, res) => {
	res.json({ status: "ok" });
});

app.use("/auth", authRoutes);
app.use(requireAuth);

app.use("/users", usersRoutes);
app.use("/teams", teamsRoutes);
app.use("/players", playersRoutes);
app.use("/matches", matchesRoutes);
app.use("/events", eventsRoutes);
app.use("/event-types", eventTypesRoutes);
app.use("/pitch-zones", pitchZonesRoutes);
app.use("/shared-reports", sharedReportsRoutes);
app.use("/ai", aiRoutes);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
	console.error(err);
	res.status(500).json({ message: "Internal server error" });
});

export default app;
