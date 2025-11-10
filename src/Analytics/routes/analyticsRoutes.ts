import { Router } from "express";
import { dashboardHandler } from "../handlers/dashboardHandler";
import { profitHandler } from "../handlers/profitHandler";

const router = Router();

// GET /analytics/dashboard/:entityId - Obtener estadísticas del dashboard
router.get("/dashboard/:entityId", dashboardHandler);

// GET /analytics/profit/:entityId/:year - Análisis de profit anual
router.get("/profit/:entityId/:year", profitHandler);

// GET /analytics/profit/:entityId/:year/:month - Análisis de profit mensual
router.get("/profit/:entityId/:year/:month", profitHandler);

export default router;

