import { PrismaClient } from "../../generated/prisma";
import { recordCashMovement } from "../../utils/cashBox";

const prisma = new PrismaClient();

interface ExecuteBudgetInput {
  userId: string;
  expenseId?: string;
  executedAt?: Date | string;
}

export const executeBudgetController = async (
  budgetId: string,
  data: ExecuteBudgetInput
) => {
  try {
    const budget = await prisma.budget.findUnique({
      where: { id: budgetId, deletedAt: null },
    });

    if (!budget) {
      throw new Error("El presupuesto no existe");
    }

    if (budget.status === "executed") {
      return budget;
    }

    const executedBudget = await prisma.budget.update({
      where: { id: budgetId },
      data: {
        status: "executed",
        executedAt: data.executedAt ? new Date(data.executedAt) : new Date(),
        expenseId: data.expenseId ?? budget.expenseId,
      },
    });

    const cashAmount = executedBudget.cashAmount
      ? parseFloat(executedBudget.cashAmount.toString())
      : 0;

    if (executedBudget.useCashBox && cashAmount > 0) {
      await recordCashMovement({
        entityId: executedBudget.entityId,
        userId: data.userId,
        amount: cashAmount,
        type: "WITHDRAW",
        description: `Ejecución de presupuesto: ${executedBudget.title}`,
        method: executedBudget.paymentMethod,
        fromCashBox: true,
        budgetId: executedBudget.id,
        expenseId: data.expenseId,
        date: executedBudget.executedAt ?? undefined,
      });
    }

    if (executedBudget.vehicleId) {
      // Recalcular finanzas del vehículo si está vinculado
      const { recalculateVehicleFinancials } = await import("../../utils/vehicleFinancials");
      await recalculateVehicleFinancials(executedBudget.vehicleId, prisma);
    }

    return executedBudget;
  } catch (error: any) {
    throw new Error(`Error executing budget: ${error.message}`);
  }
};


