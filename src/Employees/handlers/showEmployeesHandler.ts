import { Response } from "express";
import { getAllEmployees, getEmployeeById } from "../controllers/showEmployees";
import { AuthenticatedRequest } from "../../types/auth";

export const getAllEmployeesHandler = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { entityId } = req.params;
    const { branch, role, status } = req.query;

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "No autorizado",
      });
    }

    if (!entityId) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID es requerido",
      });
    }

    if (req.user.entityId !== entityId) {
      return res.status(403).json({
        status: "error",
        message: "No tienes acceso a esta entidad",
      });
    }

    const filters: any = {};
    if (branch) filters.branch = branch;
    if (role) filters.role = role;
    if (status) filters.status = status;

    const employees = await getAllEmployees(entityId, filters);

    return res.status(200).json({
      status: "success",
      message: "Empleados obtenidos exitosamente",
      result: employees,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener los empleados",
    });
  }
};

export const getEmployeeByIdHandler = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId } = req.params;

    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "No autorizado",
      });
    }

    if (!userId) {
      return res.status(400).json({
        status: "error",
        message: "User ID es requerido",
      });
    }

    const employee = await getEmployeeById(userId);

    if (employee.entityId !== req.user.entityId) {
      return res.status(403).json({
        status: "error",
        message: "No tienes acceso a este empleado",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Empleado obtenido exitosamente",
      result: employee,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener el empleado",
    });
  }
};



