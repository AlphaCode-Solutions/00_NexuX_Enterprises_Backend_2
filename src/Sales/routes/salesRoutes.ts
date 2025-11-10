import { Router } from "express";
import { createSaleHandler } from "../handlers/createSaleHandler";
import { getAllSalesHandler, getSaleByIdHandler } from "../handlers/showSalesHandler";
import { updateSaleHandler } from "../handlers/updateSaleHandler";

const salesRouter = Router();

// Crear venta
salesRouter.post("/", createSaleHandler);

// Obtener todas las ventas de una entidad
salesRouter.get("/entity/:entityId", getAllSalesHandler);

// Obtener una venta por ID
salesRouter.get("/:saleId", getSaleByIdHandler);

// Actualizar venta
salesRouter.put("/:saleId", updateSaleHandler);

export default salesRouter;


