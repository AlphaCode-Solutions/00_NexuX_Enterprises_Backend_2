import { Request, Response } from "express";
import { createSaleController } from "../controllers/createSale";

export const createSaleHandler = async (req: Request, res: Response) => {
  try {
    const saleData = req.body;
    
    // Validaciones básicas
    if (!saleData.vehicleId || !saleData.clientName || !saleData.clientPhone || !saleData.salePrice) {
      return res.status(400).json({
        status: 'error',
        message: 'Datos requeridos: vehicleId, clientName, clientPhone, salePrice'
      });
    }

    if (!saleData.entityId || !saleData.userId) {
      return res.status(400).json({
        status: 'error',
        message: 'entityId y userId son requeridos'
      });
    }

    const sale = await createSaleController(saleData);

    res.status(201).json({
      status: 'success',
      message: 'Venta creada exitosamente',
      result: sale
    });
  } catch (error: any) {
    console.error('Error in createSaleHandler:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};


