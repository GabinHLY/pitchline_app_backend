import { Router } from "express";
import { SharedReportsController } from "./sharedReports.controller";

const router = Router();
const controller = new SharedReportsController();

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", controller.create);
router.delete("/:id", controller.remove);

export default router;
