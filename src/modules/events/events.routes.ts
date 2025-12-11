import { Router } from "express";
import { EventsController } from "./events.controller";

const router = Router();
const controller = new EventsController();

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", controller.create);
router.delete("/:id", controller.remove);

export default router;
