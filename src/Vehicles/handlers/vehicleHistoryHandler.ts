import { Request, Response } from "express";
import { getVehicleByPlate, getVehicleCompleteHistory } from "../controllers/vehicleHistoryController";

export const searchByPlateHandler = async (req: Request, res: Response) => {
  try {
    const { licensePlate, entityId } = req.params;

    if (!licensePlate || !entityId) {
      return res.status(400).json({
        status: "error",
        message: "License plate and entity ID are required",
      });
    }

    const result = await getVehicleByPlate(licensePlate, entityId);
    
    if (result.status === "error") {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error searching vehicle by plate",
    });
  }
};

export const getVehicleHistoryHandler = async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;

    if (!vehicleId) {
      return res.status(400).json({
        status: "error",
        message: "Vehicle ID is required",
      });
    }

    const result = await getVehicleCompleteHistory(vehicleId);

    if (result.status === "error") {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error fetching vehicle history",
    });
  }
};



