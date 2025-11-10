import { PrismaClient, Prisma } from "../../generated/prisma";
import { recalculateVehicleFinancials } from "../../utils/vehicleFinancials";
import { recordCashMovement } from "../../utils/cashBox";

const prisma = new PrismaClient();

// Función para normalizar nombres de sucursal
const normalizeBranchName = (branch: string | null | undefined): string => {
  if (!branch) return 'general';
  const branchUpper = branch.toUpperCase().trim();
  if (branchUpper === 'GENERAL') {
    return 'general';
  }
  if (branchUpper.includes('BANDERA') || branchUpper.includes('PIPIO')) {
    return 'Bandera de los Andes';
  }
  if (branchUpper.includes('GODOY') || branchUpper.includes('CRUZ')) {
    return 'Godoy Cruz';
  }
  if (branchUpper.includes('GUILLE') || branchUpper.includes('GUILLERMO')) {
    return 'Guille';
  }
  return branch.trim();
};

interface ExpenseUpdateInput {
  description?: string;
  amount?: number;
  category?: string;
  subcategory?: string;
  expenseDate?: Date | string;
  paymentMethod?: string;
  branch?: string;
  vehicleId?: string | null;
  invoiceNumber?: string;
  notes?: string;
  isRecurring?: boolean;
  recurringPeriod?: string;
  cashAmount?: number;
  transferAmount?: number;
  useCashBox?: boolean;
  entityId?: string;
  userId?: string;
}

export const updateExpenseController = async (
  expenseId: string,
  updateData: ExpenseUpdateInput
) => {
  try {
    const previousExpense = await prisma.expense.findUnique({
      where: { id: expenseId },
      select: {
        vehicleId: true,
        entityId: true,
        userId: true,
        cashAmount: true,
        paymentMethod: true,
        useCashBox: true,
      },
    });

    if (!previousExpense) {
      throw new Error("El gasto no existe");
    }

    const dataToUpdate: any = { ...updateData };

    // Convertir fecha si es necesario
    if (updateData.expenseDate) {
      dataToUpdate.expenseDate = new Date(updateData.expenseDate);
    }

    if (updateData.branch !== undefined) {
      dataToUpdate.branch = normalizeBranchName(updateData.branch);
    }

    if (updateData.amount !== undefined) {
      dataToUpdate.amount = new Prisma.Decimal(updateData.amount);
    }

    if (updateData.cashAmount !== undefined) {
      dataToUpdate.cashAmount = new Prisma.Decimal(updateData.cashAmount || 0);
    }

    if (updateData.transferAmount !== undefined) {
      dataToUpdate.transferAmount = new Prisma.Decimal(updateData.transferAmount || 0);
    }

    if (updateData.useCashBox !== undefined) {
      dataToUpdate.useCashBox = updateData.useCashBox;
    }

    if (updateData.vehicleId !== undefined) {
      dataToUpdate.vehicleId = updateData.vehicleId;
    }

    const expense = await prisma.expense.update({
      where: {
        id: expenseId,
      },
      data: {
        ...dataToUpdate,
        updatedAt: new Date(),
      },
      include: {
        registeredBy: {
          select: {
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

    const vehicleIds = new Set<string>();
    if (previousExpense?.vehicleId) vehicleIds.add(previousExpense.vehicleId);
    if (expense.vehicleId) vehicleIds.add(expense.vehicleId);

    for (const id of vehicleIds) {
      await recalculateVehicleFinancials(id, prisma);
    }

    const previousCash = previousExpense.cashAmount
      ? parseFloat(previousExpense.cashAmount.toString())
      : 0;
    const newCash = expense.cashAmount ? parseFloat(expense.cashAmount.toString()) : 0;
    const cashDifference = newCash - previousCash;

    const effectivePaymentMethod = expense.paymentMethod?.toLowerCase() || previousExpense.paymentMethod?.toLowerCase() || "";
    const cashMethods = ["cash", "efectivo", "mixto", "mixed"];
    const previouslyUsingCash = previousExpense.useCashBox || previousCash > 0 || cashMethods.includes(previousExpense.paymentMethod?.toLowerCase() || "");
    const targetUsesCash = updateData.useCashBox ?? expense.useCashBox ?? cashMethods.includes(effectivePaymentMethod);

    if ((previouslyUsingCash || targetUsesCash) && cashDifference !== 0) {
      await recordCashMovement({
        entityId: updateData.entityId || previousExpense.entityId,
        userId: updateData.userId || previousExpense.userId,
        amount: Math.abs(cashDifference),
        type: cashDifference > 0 ? "WITHDRAW" : "DEPOSIT",
        description: `Actualización de gasto: ${expense.description}`,
        method: expense.paymentMethod,
        fromCashBox: true,
        expenseId: expense.id,
      });
    }

    return expense;
  } catch (error: any) {
    throw new Error(`Error updating expense: ${error.message}`);
  }
};



