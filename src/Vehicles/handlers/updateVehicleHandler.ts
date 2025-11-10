import { Request, Response } from "express";
import { updateVehicleController } from "../controllers/updateVehicle";

export const updateVehicleHandler = async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;
    const updateData = req.body;

    if (!vehicleId) {
      return res.status(400).json({
        status: "error",
        message: "Vehicle ID is required",
      });
    }

    const vehicle = await updateVehicleController(vehicleId, updateData);

    return res.status(200).json({
      status: "success",
      message: "Vehicle updated successfully",
      result: vehicle,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error updating vehicle",
    });
  }
};



