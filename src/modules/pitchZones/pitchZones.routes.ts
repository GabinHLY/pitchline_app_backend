import { Router } from "express";
import { PitchZonesController } from "./pitchZones.controller";

const router = Router();
const controller = new PitchZonesController();

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", controller.create);
router.delete("/:id", controller.remove);

export default router;
