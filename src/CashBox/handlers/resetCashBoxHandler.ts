import { Response } from "express";
import { AuthenticatedRequest } from "../../types/auth";
import { resetCashBoxController } from "../controllers/resetCashBox";

export const resetCashBoxHandler = async (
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

    await resetCashBoxController(req.user.entityId, req.user.id);

    return res.status(200).json({
      status: "success",
      message: "Caja chica reiniciada a $500.000",
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al reiniciar la caja chica",
    });
  }
};


