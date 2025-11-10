import { Response } from "express";
import { listBudgetsController } from "../controllers/showBudgets";
import { AuthenticatedRequest } from "../../types/auth";

export const listBudgetsHandler = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Usuario no autenticado",
      });
    }

    const budgets = await listBudgetsController(req.user.entityId, req.query);

    return res.status(200).json({
      status: "success",
      message: "Presupuestos obtenidos",
      result: budgets,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener los presupuestos",
    });
  }
};


