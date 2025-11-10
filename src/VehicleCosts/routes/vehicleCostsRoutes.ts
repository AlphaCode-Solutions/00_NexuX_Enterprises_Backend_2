import { Router } from "express";
import { createVehicleCostHandler } from "../handlers/createVehicleCostHandler";
import {
  getAllVehicleCostsHandler,
  getVehicleCostsHandler,
  getVehicleCostByIdHandler,
} from "../handlers/showVehicleCostsHandler";
import { updateVehicleCostHandler } from "../handlers/updateVehicleCostHandler";
import { deleteVehicleCostHandler, hardDeleteVehicleCostHandler } from "../handlers/deleteVehicleCostHandler";

const router = Router();

// POST /vehicle-costs - Crear un nuevo costo
router.post("/", createVehicleCostHandler);

// GET /vehicle-costs/entity/:entityId - Obtener todos los costos de una entidad
router.get("/entity/:entityId", getAllVehicleCostsHandler);

// GET /vehicle-costs/vehicle/:vehicleId/:entityId - Obtener costos de un vehículo específico
router.get("/vehicle/:vehicleId/:entityId", getVehicleCostsHandler);

// GET /vehicle-costs/:costId - Obtener un costo por ID
router.get("/:costId", getVehicleCostByIdHandler);

// PUT /vehicle-costs/:costId - Actualizar un costo
router.put("/:costId", updateVehicleCostHandler);

// DELETE /vehicle-costs/:costId - Eliminar un costo (soft delete)
router.delete("/:costId", deleteVehicleCostHandler);

// DELETE /vehicle-costs/:costId/hard - Eliminar permanentemente
router.delete("/:costId/hard", hardDeleteVehicleCostHandler);

export default router;



