import { Request, Response } from "express";
import {
  getAllVehicleCosts,
  getVehicleCostsByVehicle,
  getVehicleCostById,
} from "../controllers/showVehicleCosts";

export const getAllVehicleCostsHandler = async (req: Request, res: Response) => {
  try {
    const { entityId } = req.params;

    if (!entityId) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID es requerido",
      });
    }

    const costs = await getAllVehicleCosts(entityId);

    return res.status(200).json({
      status: "success",
      message: "Costos obtenidos exitosamente",
      result: costs,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener los costos",
    });
  }
};

export const getVehicleCostsHandler = async (req: Request, res: Response) => {
  try {
    const { vehicleId, entityId } = req.params;

    if (!vehicleId || !entityId) {
      return res.status(400).json({
        status: "error",
        message: "Vehicle ID y Entity ID son requeridos",
      });
    }

    const result = await getVehicleCostsByVehicle(vehicleId, entityId);

    return res.status(200).json({
      status: "success",
      message: "Costos del vehículo obtenidos exitosamente",
      result,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener los costos del vehículo",
    });
  }
};

export const getVehicleCostByIdHandler = async (req: Request, res: Response) => {
  try {
    const { costId } = req.params;

    if (!costId) {
      return res.status(400).json({
        status: "error",
        message: "Cost ID es requerido",
      });
    }

    const cost = await getVehicleCostById(costId);

    return res.status(200).json({
      status: "success",
      message: "Costo obtenido exitosamente",
      result: cost,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener el costo",
    });
  }
};



