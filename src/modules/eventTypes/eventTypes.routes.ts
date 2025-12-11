import { Router } from "express";
import { EventTypesController } from "./eventTypes.controller";

const router = Router();
const controller = new EventTypesController();

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", controller.create);
router.delete("/:id", controller.remove);

export default router;
