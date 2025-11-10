import { Router } from "express";
import { newVehicleHandler } from "../handlers/newVehicleHandler";
import { getAllVehiclesHandler, getVehicleByIdHandler } from "../handlers/showVehiclesHandler";
import { updateVehicleHandler } from "../handlers/updateVehicleHandler";
import { deleteVehicleHandler, hardDeleteVehicleHandler } from "../handlers/deleteVehicleHandler";
import { searchByPlateHandler, getVehicleHistoryHandler } from "../handlers/vehicleHistoryHandler";

const vehicleRouter = Router();

// Crear vehículo
vehicleRouter.post("/", newVehicleHandler);

// Obtener todos los vehículos de una entidad
vehicleRouter.get("/entity/:entityId", getAllVehiclesHandler);

// Buscar vehículo por patente (DEBE estar ANTES de /:vehicleId)
vehicleRouter.get("/search/plate/:licensePlate/:entityId", searchByPlateHandler);

// Obtener historial completo de un vehículo
vehicleRouter.get("/history/:vehicleId", getVehicleHistoryHandler);

// Obtener un vehículo por ID
vehicleRouter.get("/:vehicleId", getVehicleByIdHandler);

// Actualizar vehículo
vehicleRouter.put("/:vehicleId", updateVehicleHandler);

// Eliminar vehículo (soft delete)
vehicleRouter.delete("/:vehicleId", deleteVehicleHandler);

// Eliminar vehículo permanentemente
vehicleRouter.delete("/:vehicleId/hard", hardDeleteVehicleHandler);

export default vehicleRouter;

