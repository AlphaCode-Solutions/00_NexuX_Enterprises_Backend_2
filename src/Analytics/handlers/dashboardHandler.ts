import { Request, Response } from "express";
import { getDashboardStats } from "../controllers/dashboard-controller";

export const dashboardHandler = async (req: Request, res: Response) => {
  try {
    const { entityId } = req.params;
    const { branch } = req.query;

    if (!entityId) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID is required",
      });
    }

    const stats = await getDashboardStats(entityId, branch as string);
    return res.status(200).json(stats);
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error fetching dashboard stats",
    });
  }
};

