import { Response } from "express";
import { updateExpenseController } from "../controllers/updateExpense";
import { AuthenticatedRequest } from "../../types/auth";

export const updateExpenseHandler = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { expenseId } = req.params;

    if (!expenseId) {
      return res.status(400).json({
        status: "error",
        message: "Expense ID es requerido",
      });
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        status: "error",
        message: "No hay datos para actualizar",
      });
    }

    const expense = await updateExpenseController(expenseId, {
      ...req.body,
      entityId: req.body.entityId || req.user?.entityId,
      userId: req.body.userId || req.user?.id,
    });

    return res.status(200).json({
      status: "success",
      message: "Gasto actualizado exitosamente",
      result: expense,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al actualizar el gasto",
    });
  }
};



