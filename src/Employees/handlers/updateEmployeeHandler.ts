import { Response } from "express";
import { updateEmployeeController } from "../controllers/updateEmployee";
import { AuthenticatedRequest } from "../../types/auth";

export const updateEmployeeHandler = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        status: "error",
        message: "User ID es requerido",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "No autorizado",
      });
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        status: "error",
        message: "No hay datos para actualizar",
      });
    }

    const employee = await updateEmployeeController(userId, req.body);

    return res.status(200).json({
      status: "success",
      message: "Empleado actualizado exitosamente",
      result: employee,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al actualizar el empleado",
    });
  }
};



