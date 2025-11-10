import { PrismaClient } from "../../generated/prisma";
import { recordCashMovement } from "../../utils/cashBox";

const prisma = new PrismaClient();

export interface CashMovementInput {
  amount: number;
  type: "DEPOSIT" | "WITHDRAW" | "RESET";
  description?: string;
  method?: string;
  fromCashBox?: boolean;
  budgetId?: string;
  expenseId?: string;
  date?: Date | string;
  entityId: string;
  userId: string;
}

export const recordCashMovementController = async (
  data: CashMovementInput
) => {
  try {
    const movement = await recordCashMovement({
      entityId: data.entityId,
      userId: data.userId,
      amount: data.amount,
      type: data.type,
      description: data.description,
      method: data.method,
      fromCashBox: data.fromCashBox ?? true,
      budgetId: data.budgetId,
      expenseId: data.expenseId,
      date: data.date ? new Date(data.date) : undefined,
      tx: prisma,
    });

    return movement;
  } catch (error: any) {
    throw new Error(`Error registrando movimiento de caja: ${error.message}`);
  }
};


