import { Request, Response } from "express";
import { getAllSalesController, getSaleByIdController } from "../controllers/showSales";

export const getAllSalesHandler = async (req: Request, res: Response) => {
  try {
    const { entityId } = req.params;
    const filters = req.query;

    const sales = await getAllSalesController(entityId, filters as any);

    res.status(200).json({
      status: 'success',
      message: 'Ventas obtenidas exitosamente',
      result: sales
    });
  } catch (error: any) {
    console.error('Error in getAllSalesHandler:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getSaleByIdHandler = async (req: Request, res: Response) => {
  try {
    const { saleId } = req.params;

    const sale = await getSaleByIdController(saleId);

    res.status(200).json({
      status: 'success',
      message: 'Venta obtenida exitosamente',
      result: sale
    });
  } catch (error: any) {
    console.error('Error in getSaleByIdHandler:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};


