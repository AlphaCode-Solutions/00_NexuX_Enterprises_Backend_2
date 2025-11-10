import { Response } from "express";
import { createExpenseController } from "../controllers/createExpense";
import { AuthenticatedRequest } from "../../types/auth";

export const createExpenseHandler = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        status: "error",
        message: "Se requiere información del gasto",
      });
    }

    const payload = {
      ...req.body,
      entityId: req.body.entityId || req.user?.entityId,
      userId: req.body.userId || req.user?.id,
    };

    if (!payload.entityId || !payload.userId) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID y User ID son requeridos",
      });
    }

    const expense = await createExpenseController(payload);

    return res.status(201).json({
      status: "success",
      message: "Gasto creado exitosamente",
      result: expense,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al crear el gasto",
    });
  }
};



