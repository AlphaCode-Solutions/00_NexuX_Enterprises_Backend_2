import { Response } from "express";
import { listCashMovementsController } from "../controllers/listMovements";
import { AuthenticatedRequest } from "../../types/auth";

export const listMovementsHandler = async (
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

    const movements = await listCashMovementsController(
      req.user.entityId,
      req.query as any
    );

    return res.status(200).json({
      status: "success",
      message: "Movimientos obtenidos",
      result: movements,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener movimientos",
    });
  }
};


