import { PrismaClient } from "../../generated/prisma";
import { recalculateVehicleFinancials } from "../../utils/vehicleFinancials";
import { recordCashMovement } from "../../utils/cashBox";

const prisma = new PrismaClient();

export const deleteExpenseController = async (expenseId: string) => {
  try {
    const previous = await prisma.expense.findUnique({
      where: { id: expenseId },
      select: {
        vehicleId: true,
        cashAmount: true,
        entityId: true,
        userId: true,
        description: true,
      },
    });

    const expense = await prisma.expense.update({
      where: {
        id: expenseId,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    if (previous?.cashAmount && parseFloat(previous.cashAmount.toString()) > 0) {
      await recordCashMovement({
        entityId: previous.entityId,
        userId: previous.userId,
        amount: previous.cashAmount,
        type: "DEPOSIT",
        description: `Reverso de gasto eliminado: ${previous.description}`,
        method: "cash",
        fromCashBox: true,
        expenseId: expenseId,
      });
    }

    if (previous?.vehicleId) {
      await recalculateVehicleFinancials(previous.vehicleId, prisma);
    }

    return expense;
  } catch (error: any) {
    throw new Error(`Error deleting expense: ${error.message}`);
  }
};

export const hardDeleteExpenseController = async (expenseId: string) => {
  try {
    const previous = await prisma.expense.findUnique({
      where: { id: expenseId },
      select: {
        vehicleId: true,
        cashAmount: true,
        entityId: true,
        userId: true,
        description: true,
      },
    });

    const expense = await prisma.expense.delete({
      where: {
        id: expenseId,
      },
    });

    if (previous?.cashAmount && parseFloat(previous.cashAmount.toString()) > 0) {
      await recordCashMovement({
        entityId: previous.entityId,
        userId: previous.userId,
        amount: previous.cashAmount,
        type: "DEPOSIT",
        description: `Reverso de gasto eliminado: ${previous.description}`,
        method: "cash",
        fromCashBox: true,
        expenseId: expenseId,
      });
    }

    if (previous?.vehicleId) {
      await recalculateVehicleFinancials(previous.vehicleId, prisma);
    }

    return expense;
  } catch (error: any) {
    throw new Error(`Error permanently deleting expense: ${error.message}`);
  }
};



