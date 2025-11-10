import { Router } from "express";
import { authenticate } from "../../middleware/authMiddleware";
import { createBudgetHandler } from "../handlers/createBudgetHandler";
import { listBudgetsHandler } from "../handlers/listBudgetsHandler";
import { updateBudgetHandler } from "../handlers/updateBudgetHandler";
import { executeBudgetHandler } from "../handlers/executeBudgetHandler";
import { deleteBudgetHandler } from "../handlers/deleteBudgetHandler";

const budgetsRoutes = Router();

budgetsRoutes.use(authenticate);

budgetsRoutes.post("/", createBudgetHandler);
budgetsRoutes.get("/", listBudgetsHandler);
budgetsRoutes.put("/:budgetId", updateBudgetHandler);
budgetsRoutes.post("/:budgetId/execute", executeBudgetHandler);
budgetsRoutes.delete("/:budgetId", deleteBudgetHandler);

export default budgetsRoutes;


