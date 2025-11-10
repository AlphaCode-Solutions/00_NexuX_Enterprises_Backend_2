import { Prisma, PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export interface BudgetInput {
  title: string;
  description?: string;
  amount: number;
  paymentMethod: string;
  useCashBox?: boolean;
  cashAmount?: number;
  transferAmount?: number;
  scheduledDate?: Date | string;
  vehicleId?: string;
  expenseId?: string;
  entityId: string;
  userId: string;
  notes?: string;
}

export const createBudgetController = async (data: BudgetInput) => {
  try {
    const method = data.paymentMethod?.toLowerCase() || '';
    const isCash = method === 'efectivo' || method === 'cash';
    const isMixed = method === 'mixto' || method === 'mixed';
    const useCashBox = data.useCashBox ?? (isCash || (isMixed && (data.cashAmount ?? 0) > 0));

    const budget = await prisma.budget.create({
      data: {
        title: data.title,
        description: data.description,
        amount: new Prisma.Decimal(data.amount),
        paymentMethod: data.paymentMethod,
        useCashBox,
        cashAmount: new Prisma.Decimal(data.cashAmount ?? 0),
        transferAmount: new Prisma.Decimal(data.transferAmount ?? 0),
        scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : null,
        vehicleId: data.vehicleId,
        expenseId: data.expenseId,
        entityId: data.entityId,
        userId: data.userId,
        notes: data.notes,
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
      },
    });

    return budget;
  } catch (error: any) {
    throw new Error(`Error creating budget: ${error.message}`);
  }
};


