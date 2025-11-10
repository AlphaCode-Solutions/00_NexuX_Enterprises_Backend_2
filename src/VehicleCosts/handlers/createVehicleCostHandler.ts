import { Request, Response } from "express";
import { createVehicleCostController } from "../controllers/createVehicleCost";

export const createVehicleCostHandler = async (req: Request, res: Response) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        status: "error",
        message: "Se requiere información del costo",
      });
    }

    const cost = await createVehicleCostController(req.body);

    return res.status(201).json({
      status: "success",
      message: "Costo creado exitosamente",
      result: cost,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al crear el costo",
    });
  }
};



