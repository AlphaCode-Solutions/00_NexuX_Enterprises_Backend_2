import { Router } from "express";
import { getAllEmployeesHandler, getEmployeeByIdHandler } from "../handlers/showEmployeesHandler";
import { updateEmployeeHandler } from "../handlers/updateEmployeeHandler";
import { createEmployeeHandler } from "../handlers/createEmployeeHandler";
import { authenticate, authorizeRoles } from "../../middleware/authMiddleware";

const router = Router();

// GET /employees/entity/:entityId - Obtener todos los empleados de una entidad
router.get(
  "/entity/:entityId",
  authenticate,
  authorizeRoles("admin", "manager"),
  getAllEmployeesHandler
);

// GET /employees/:userId - Obtener un empleado por ID
router.get("/:userId", authenticate, authorizeRoles("admin", "manager"), getEmployeeByIdHandler);

// POST /employees - Crear un nuevo empleado (solo admin)
router.post("/", authenticate, authorizeRoles("admin"), createEmployeeHandler);

// PUT /employees/:userId - Actualizar información de empleado
router.put("/:userId", authenticate, authorizeRoles("admin"), updateEmployeeHandler);

export default router;



