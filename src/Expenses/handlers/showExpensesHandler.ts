import { Request, Response } from "express";
import {
  getAllExpenses,
  getExpensesSummary,
  getExpenseById,
} from "../controllers/showExpenses";

export const getAllExpensesHandler = async (req: Request, res: Response) => {
  try {
    const { entityId } = req.params;
    const { category, branch, month, year } = req.query;

    if (!entityId) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID es requerido",
      });
    }

    const filters: any = {};
    if (category) filters.category = category;
    if (branch) filters.branch = branch;
    if (month) filters.month = parseInt(month as string);
    if (year) filters.year = parseInt(year as string);

    const expenses = await getAllExpenses(entityId, filters);

    return res.status(200).json({
      status: "success",
      message: "Gastos obtenidos exitosamente",
      result: expenses,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener los gastos",
    });
  }
};

export const getExpensesSummaryHandler = async (req: Request, res: Response) => {
  try {
    const { entityId, year, month } = req.params;

    if (!entityId || !year) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID y año son requeridos",
      });
    }

    const yearNum = parseInt(year);
    const monthNum = month ? parseInt(month) : undefined;

    const summary = await getExpensesSummary(entityId, yearNum, monthNum);

    return res.status(200).json({
      status: "success",
      message: "Resumen de gastos obtenido exitosamente",
      result: summary,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener el resumen de gastos",
    });
  }
};

export const getExpenseByIdHandler = async (req: Request, res: Response) => {
  try {
    const { expenseId } = req.params;

    if (!expenseId) {
      return res.status(400).json({
        status: "error",
        message: "Expense ID es requerido",
      });
    }

    const expense = await getExpenseById(expenseId);

    return res.status(200).json({
      status: "success",
      message: "Gasto obtenido exitosamente",
      result: expense,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener el gasto",
    });
  }
};



