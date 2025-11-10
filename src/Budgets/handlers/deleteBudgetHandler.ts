import { Response } from "express";
import { deleteBudgetController } from "../controllers/deleteBudget";
import { AuthenticatedRequest } from "../../types/auth";

export const deleteBudgetHandler = async (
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

    const budget = await deleteBudgetController(budgetId);

    return res.status(200).json({
      status: "success",
      message: "Presupuesto eliminado",
      result: budget,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al eliminar el presupuesto",
    });
  }
};


