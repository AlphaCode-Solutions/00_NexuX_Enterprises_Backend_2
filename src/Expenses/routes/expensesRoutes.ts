import { Router } from "express";
import { createExpenseHandler } from "../handlers/createExpenseHandler";
import {
  getAllExpensesHandler,
  getExpensesSummaryHandler,
  getExpenseByIdHandler,
} from "../handlers/showExpensesHandler";
import { updateExpenseHandler } from "../handlers/updateExpenseHandler";
import { deleteExpenseHandler, hardDeleteExpenseHandler } from "../handlers/deleteExpenseHandler";

const router = Router();

// POST /expenses - Crear un nuevo gasto
router.post("/", createExpenseHandler);

// GET /expenses/entity/:entityId - Obtener todos los gastos de una entidad (con filtros opcionales)
router.get("/entity/:entityId", getAllExpensesHandler);

// GET /expenses/summary/:entityId/:year - Obtener resumen anual de gastos
router.get("/summary/:entityId/:year", getExpensesSummaryHandler);

// GET /expenses/summary/:entityId/:year/:month - Obtener resumen mensual de gastos
router.get("/summary/:entityId/:year/:month", getExpensesSummaryHandler);

// GET /expenses/:expenseId - Obtener un gasto por ID
router.get("/:expenseId", getExpenseByIdHandler);

// PUT /expenses/:expenseId - Actualizar un gasto
router.put("/:expenseId", updateExpenseHandler);

// DELETE /expenses/:expenseId - Eliminar un gasto (soft delete)
router.delete("/:expenseId", deleteExpenseHandler);

// DELETE /expenses/:expenseId/hard - Eliminar permanentemente
router.delete("/:expenseId/hard", hardDeleteExpenseHandler);

export default router;

