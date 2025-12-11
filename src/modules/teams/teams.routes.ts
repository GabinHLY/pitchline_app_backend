import { Router } from "express";
import { TeamsController } from "./teams.controller";

const router = Router();
const controller = new TeamsController();

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", controller.create);
router.delete("/:id", controller.remove);

export default router;
