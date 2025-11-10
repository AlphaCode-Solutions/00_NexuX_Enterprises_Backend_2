import { Request, Response } from "express";
import { calculateNetProfit } from "../controllers/profit-controller";

export const profitHandler = async (req: Request, res: Response) => {
  try {
    const { entityId, year, month } = req.params;
    const { branch } = req.query;

    if (!entityId || !year) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID y año son requeridos",
      });
    }

    const yearNum = parseInt(year);
    const monthNum = month ? parseInt(month) : undefined;

    const analysis = await calculateNetProfit(entityId, yearNum, monthNum, branch as string);
    return res.status(200).json(analysis);
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error calculating profit",
    });
  }
};

