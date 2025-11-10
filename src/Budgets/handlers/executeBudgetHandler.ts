import { Response } from "express";
import { executeBudgetController } from "../controllers/executeBudget";
import { AuthenticatedRequest } from "../../types/auth";

export const executeBudgetHandler = async (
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

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const budget = await executeBudgetController(budgetId, {
      ...req.body,
      userId: req.user.id,
    });

    return res.status(200).json({
      status: "success",
      message: "Presupuesto ejecutado",
      result: budget,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al ejecutar el presupuesto",
    });
  }
};


