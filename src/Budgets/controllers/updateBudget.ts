import { Prisma, PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

interface BudgetUpdateInput {
  title?: string;
  description?: string;
  amount?: number;
  paymentMethod?: string;
  useCashBox?: boolean;
  cashAmount?: number;
  transferAmount?: number;
  scheduledDate?: Date | string | null;
  vehicleId?: string | null;
  status?: string;
  notes?: string;
  expenseId?: string | null;
}

export const updateBudgetController = async (
  budgetId: string,
  data: BudgetUpdateInput
) => {
  try {
    const existing = await prisma.budget.findUnique({
      where: { id: budgetId, deletedAt: null },
    });

    if (!existing) {
      throw new Error("El presupuesto no existe");
    }

    const payload: any = { ...data };

    const existingCashAmount = existing.cashAmount ? parseFloat(existing.cashAmount.toString()) : 0;
    const method = data.paymentMethod?.toLowerCase() || existing.paymentMethod.toLowerCase();
    const isCash = method === 'efectivo' || method === 'cash';
    const isTransfer = method === 'transferencia' || method === 'transfer';
    const isMixed = method === 'mixto' || method === 'mixed';
    const desiredCashAmount = data.cashAmount ?? existingCashAmount;

    if (data.amount !== undefined) {
      payload.amount = new Prisma.Decimal(data.amount);
    }

    if (data.cashAmount !== undefined) {
      payload.cashAmount = new Prisma.Decimal(data.cashAmount ?? 0);
    }

    if (data.transferAmount !== undefined) {
      payload.transferAmount = new Prisma.Decimal(data.transferAmount ?? 0);
    }

    if (data.scheduledDate !== undefined) {
      payload.scheduledDate = data.scheduledDate ? new Date(data.scheduledDate) : null;
    }

    if (data.useCashBox === undefined) {
      payload.useCashBox = isCash || (isMixed && desiredCashAmount > 0);
    }

    if (isTransfer) {
      payload.cashAmount = new Prisma.Decimal(0);
      payload.useCashBox = false;
    }

    if (!isCash && !isMixed && !isTransfer && data.cashAmount === undefined) {
      payload.cashAmount = new Prisma.Decimal(0);
      payload.useCashBox = false;
    }

    const budget = await prisma.budget.update({
      where: { id: budgetId },
      data: {
        ...payload,
        updatedAt: new Date(),
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name_or_social_reason: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            brand: true,
            model: true,
            licensePlate: true,
          },
        },
        cashMovements: true,
      },
    });

    return budget;
  } catch (error: any) {
    throw new Error(`Error updating budget: ${error.message}`);
  }
};


