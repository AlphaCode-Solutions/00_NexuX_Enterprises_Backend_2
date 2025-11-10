import { Request, Response } from "express";
import { getAllVehiclesController, getVehicleByIdController } from "../controllers/showVehicles";

export const getAllVehiclesHandler = async (req: Request, res: Response) => {
  try {
    const { entityId } = req.params;
    const { status, brand, year, minPrice, maxPrice } = req.query;

    if (!entityId) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID is required",
      });
    }

    const filters = {
      status: status as string | undefined,
      brand: brand as string | undefined,
      year: year ? parseInt(year as string) : undefined,
      minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
    };

    const vehicles = await getAllVehiclesController(entityId, filters);

    return res.status(200).json({
      status: "success",
      message: "Vehicles retrieved successfully",
      result: vehicles,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error fetching vehicles",
    });
  }
};

export const getVehicleByIdHandler = async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;

    if (!vehicleId) {
      return res.status(400).json({
        status: "error",
        message: "Vehicle ID is required",
      });
    }

    const vehicle = await getVehicleByIdController(vehicleId);

    return res.status(200).json({
      status: "success",
      message: "Vehicle retrieved successfully",
      result: vehicle,
    });
  } catch (error: any) {
    return res.status(404).json({
      status: "error",
      message: error.message || "Vehicle not found",
    });
  }
};



