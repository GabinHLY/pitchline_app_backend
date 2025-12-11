import fs from "node:fs";
import path from "node:path";
import type { NextFunction, Request, Response } from "express";
import { Router } from "express";
import multer from "multer";
import { MatchesController } from "./matches.controller";

const router = Router();
const controller = new MatchesController();

const videosDir = path.join(process.cwd(), "uploads", "videos");
fs.mkdirSync(videosDir, { recursive: true });

const storage = multer.diskStorage({
	destination: (_req, _file, cb) => cb(null, videosDir),
	filename: (_req, file, cb) => {
		const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
		cb(null, `${Date.now()}-${safeName}`);
	},
});

const upload = multer({
	storage,
	limits: { fileSize: 5 * 1024 * 1024 * 1024 },
	fileFilter: (_req, file, cb) => {
		if (!file.mimetype.startsWith("video/")) {
			cb(new Error("Le fichier doit être une vidéo"));
			return;
		}
		cb(null, true);
	},
});

const handleUpload = (req: Request, res: Response, next: NextFunction) => {
	upload.single("file")(req, res, (err: unknown) => {
		if (err instanceof Error) {
			res.status(400).json({ message: err.message });
			return;
		}
		next();
	});
};

router.post("/upload", handleUpload, controller.uploadVideo);
router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", controller.create);
router.delete("/:id", controller.remove);

export default router;
