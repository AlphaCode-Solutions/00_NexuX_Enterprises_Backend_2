import { Request, Response } from "express";
import { deleteVehicleController, hardDeleteVehicleController } from "../controllers/deleteVehicle";

export const deleteVehicleHandler = async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;

    if (!vehicleId) {
      return res.status(400).json({
        status: "error",
        message: "Vehicle ID is required",
      });
    }

    await deleteVehicleController(vehicleId);

    return res.status(200).json({
      status: "success",
      message: "Vehicle deleted successfully",
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error deleting vehicle",
    });
  }
};

export const hardDeleteVehicleHandler = async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;

    if (!vehicleId) {
      return res.status(400).json({
        status: "error",
        message: "Vehicle ID is required",
      });
    }

    await hardDeleteVehicleController(vehicleId);

    return res.status(200).json({
      status: "success",
      message: "Vehicle permanently deleted",
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error permanently deleting vehicle",
    });
  }
};



