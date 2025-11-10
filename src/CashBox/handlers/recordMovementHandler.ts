import { Response } from "express";
import { recordCashMovementController } from "../controllers/recordMovement";
import { AuthenticatedRequest } from "../../types/auth";

export const recordMovementHandler = async (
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

    const movement = await recordCashMovementController({
      ...req.body,
      entityId: req.user.entityId,
      userId: req.user.id,
    });

    return res.status(201).json({
      status: "success",
      message: "Movimiento registrado",
      result: movement,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al registrar el movimiento",
    });
  }
};


