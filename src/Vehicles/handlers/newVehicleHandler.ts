import { Request, Response } from "express";
import { createVehicleController } from "../controllers/newVehicle";

export const newVehicleHandler = async (req: Request, res: Response) => {
  try {
    const vehicleData = req.body;

    // Validar datos requeridos
    if (!vehicleData.brand || !vehicleData.model || !vehicleData.year || 
        !vehicleData.color || !vehicleData.price || !vehicleData.entityId || 
        !vehicleData.userId) {
      return res.status(400).json({
        status: "error",
        message: "Missing required fields: brand, model, year, color, price, entityId, userId",
      });
    }

    const vehicle = await createVehicleController(vehicleData);

    return res.status(201).json({
      status: "success",
      message: "Vehicle created successfully",
      result: vehicle,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error creating vehicle",
    });
  }
};



