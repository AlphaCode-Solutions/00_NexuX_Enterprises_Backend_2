import { Request, Response } from "express";
import { updateSaleController } from "../controllers/updateSale";

export const updateSaleHandler = async (req: Request, res: Response) => {
  try {
    const { saleId } = req.params;
    const updateData = req.body;

    const sale = await updateSaleController(saleId, updateData);

    res.status(200).json({
      status: 'success',
      message: 'Venta actualizada exitosamente',
      result: sale
    });
  } catch (error: any) {
    console.error('Error in updateSaleHandler:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};


