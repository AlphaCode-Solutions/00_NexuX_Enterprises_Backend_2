import { Request, Response } from "express";
import { updateVehicleCostController } from "../controllers/updateVehicleCost";

export const updateVehicleCostHandler = async (req: Request, res: Response) => {
  try {
    const { costId } = req.params;

    if (!costId) {
      return res.status(400).json({
        status: "error",
        message: "Cost ID es requerido",
      });
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        status: "error",
        message: "No hay datos para actualizar",
      });
    }

    const cost = await updateVehicleCostController(costId, req.body);

    return res.status(200).json({
      status: "success",
      message: "Costo actualizado exitosamente",
      result: cost,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al actualizar el costo",
    });
  }
};



