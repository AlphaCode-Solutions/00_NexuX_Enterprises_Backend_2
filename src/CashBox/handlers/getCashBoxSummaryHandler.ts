import { Response } from "express";
import { getCashBoxSummaryController } from "../controllers/getCashBoxSummary";
import { AuthenticatedRequest } from "../../types/auth";

export const getCashBoxSummaryHandler = async (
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

    const summary = await getCashBoxSummaryController(
      req.user.entityId,
      req.query.date as string | undefined
    );

    return res.status(200).json({
      status: "success",
      message: "Resumen de caja obtenido",
      result: summary,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener el resumen de caja",
    });
  }
};


