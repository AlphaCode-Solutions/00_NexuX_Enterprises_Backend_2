import { Response } from "express";
import { updateBudgetController } from "../controllers/updateBudget";
import { AuthenticatedRequest } from "../../types/auth";

export const updateBudgetHandler = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const { budgetId } = req.params;

    if (!budgetId) {
      return res.status(400).json({
        status: "error",
        message: "Se requiere el ID del presupuesto",
      });
    }

    const budget = await updateBudgetController(budgetId, req.body);

    return res.status(200).json({
      status: "success",
      message: "Presupuesto actualizado",
      result: budget,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al actualizar el presupuesto",
    });
  }
};


