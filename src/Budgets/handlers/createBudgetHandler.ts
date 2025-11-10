import { Response } from "express";
import { createBudgetController } from "../controllers/createBudget";
import { AuthenticatedRequest } from "../../types/auth";

export const createBudgetHandler = async (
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

    const { entityId } = req.user;
    const userId = req.user.id;

    const budget = await createBudgetController({
      ...req.body,
      entityId,
      userId,
    });

    return res.status(201).json({
      status: "success",
      message: "Presupuesto creado exitosamente",
      result: budget,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al crear el presupuesto",
    });
  }
};


