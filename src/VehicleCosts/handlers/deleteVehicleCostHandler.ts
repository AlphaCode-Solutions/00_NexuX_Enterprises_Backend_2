import { Request, Response } from "express";
import { deleteVehicleCostController, hardDeleteVehicleCostController } from "../controllers/deleteVehicleCost";

export const deleteVehicleCostHandler = async (req: Request, res: Response) => {
  try {
    const { costId } = req.params;

    if (!costId) {
      return res.status(400).json({
        status: "error",
        message: "Cost ID es requerido",
      });
    }

    const cost = await deleteVehicleCostController(costId);

    return res.status(200).json({
      status: "success",
      message: "Costo eliminado exitosamente",
      result: cost,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al eliminar el costo",
    });
  }
};

export const hardDeleteVehicleCostHandler = async (req: Request, res: Response) => {
  try {
    const { costId } = req.params;

    if (!costId) {
      return res.status(400).json({
        status: "error",
        message: "Cost ID es requerido",
      });
    }

    const cost = await hardDeleteVehicleCostController(costId);

    return res.status(200).json({
      status: "success",
      message: "Costo eliminado permanentemente",
      result: cost,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al eliminar permanentemente el costo",
    });
  }
};



