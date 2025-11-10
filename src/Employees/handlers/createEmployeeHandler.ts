import { Response } from "express";
import { createEmployeeController } from "../controllers/createEmployee";
import { AuthenticatedRequest } from "../../types/auth";

export const createEmployeeHandler = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({
        status: "error",
        message: "No autorizado",
      });
    }

    const { name, email, password, role, branch, phone, hireDate, salary, commissionRate, commissionAmount } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Nombre, email y contraseña son obligatorios",
      });
    }

    const employee = await createEmployeeController({
      name,
      email,
      password,
      role,
      branch,
      phone,
      hireDate,
      salary,
      commissionRate,
      commissionAmount,
      entityId: currentUser.entityId,
    });

    return res.status(201).json({
      status: "success",
      message: "Empleado creado exitosamente",
      result: employee,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al crear el empleado",
    });
  }
};

