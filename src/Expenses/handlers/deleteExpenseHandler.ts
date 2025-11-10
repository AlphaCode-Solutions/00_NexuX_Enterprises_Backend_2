import { Request, Response } from "express";
import { deleteExpenseController, hardDeleteExpenseController } from "../controllers/deleteExpense";

export const deleteExpenseHandler = async (req: Request, res: Response) => {
  try {
    const { expenseId } = req.params;

    if (!expenseId) {
      return res.status(400).json({
        status: "error",
        message: "Expense ID es requerido",
      });
    }

    const expense = await deleteExpenseController(expenseId);

    return res.status(200).json({
      status: "success",
      message: "Gasto eliminado exitosamente",
      result: expense,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al eliminar el gasto",
    });
  }
};

export const hardDeleteExpenseHandler = async (req: Request, res: Response) => {
  try {
    const { expenseId } = req.params;

    if (!expenseId) {
      return res.status(400).json({
        status: "error",
        message: "Expense ID es requerido",
      });
    }

    const expense = await hardDeleteExpenseController(expenseId);

    return res.status(200).json({
      status: "success",
      message: "Gasto eliminado permanentemente",
      result: expense,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al eliminar permanentemente el gasto",
    });
  }
};



