import { Router } from "express";
import { authenticate } from "../../middleware/authMiddleware";
import { recordMovementHandler } from "../handlers/recordMovementHandler";
import { getCashBoxSummaryHandler } from "../handlers/getCashBoxSummaryHandler";
import { listMovementsHandler } from "../handlers/listMovementsHandler";
import { resetCashBoxHandler } from "../handlers/resetCashBoxHandler";

const cashBoxRoutes = Router();

cashBoxRoutes.use(authenticate);

cashBoxRoutes.get("/summary", getCashBoxSummaryHandler);
cashBoxRoutes.get("/movements", listMovementsHandler);
cashBoxRoutes.post("/movements", recordMovementHandler);
cashBoxRoutes.post("/reset", resetCashBoxHandler);

export default cashBoxRoutes;


