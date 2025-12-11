import { Router } from "express";
import { PlayersController } from "./players.controller";

const router = Router();
const controller = new PlayersController();

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", controller.create);
router.delete("/:id", controller.remove);

export default router;
