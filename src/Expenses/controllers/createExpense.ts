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

interface ExpenseInput {
  description: string;
  amount: number;
  category: string; // rent, salaries, utilities, marketing, maintenance, administrative, other
  subcategory?: string;
  expenseDate?: Date | string;
  paymentMethod: string; // cash, transfer, card, check
  branch?: string; // Sucursal específica o "general"
  vehicleId?: string;
  invoiceNumber?: string;
  notes?: string;
  isRecurring?: boolean;
  recurringPeriod?: string; // monthly, quarterly, yearly
  cashAmount?: number;
  transferAmount?: number;
  useCashBox?: boolean;
  entityId: string;
  userId: string;
}

export const createExpenseController = async (expenseData: ExpenseInput) => {
  try {
    const method = expenseData.paymentMethod?.toLowerCase() || "";
    const isCash = ["cash", "efectivo"].includes(method);
    const isTransfer = ["transfer", "transferencia"].includes(method);
    const isMixed = method === "mixto" || method === "mixed";
    const cashAmount = expenseData.cashAmount ?? (isCash ? expenseData.amount : 0);
    const transferAmount = expenseData.transferAmount ?? (isTransfer ? expenseData.amount : 0);
    const useCashBox = expenseData.useCashBox ?? (isCash || (isMixed && (cashAmount ?? 0) > 0));

    const expense = await prisma.expense.create({
      data: {
        description: expenseData.description,
        amount: new Prisma.Decimal(expenseData.amount),
        category: expenseData.category,
        subcategory: expenseData.subcategory,
        expenseDate: expenseData.expenseDate ? new Date(expenseData.expenseDate) : new Date(),
        paymentMethod: expenseData.paymentMethod,
        branch: normalizeBranchName(expenseData.branch),
        vehicleId: expenseData.vehicleId,
        invoiceNumber: expenseData.invoiceNumber,
        notes: expenseData.notes,
        isRecurring: expenseData.isRecurring || false,
        recurringPeriod: expenseData.recurringPeriod,
        cashAmount: new Prisma.Decimal(cashAmount || 0),
        transferAmount: new Prisma.Decimal(transferAmount || 0),
        useCashBox,
        entityId: expenseData.entityId,
        userId: expenseData.userId,
      },
      include: {
        registeredBy: {
          select: {
            id: true,
            name_or_social_reason: true,
            email: true,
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

    if (expense.vehicleId) {
      await recalculateVehicleFinancials(expense.vehicleId, prisma);
    }

    if (useCashBox && (cashAmount ?? 0) > 0) {
      await recordCashMovement({
        entityId: expenseData.entityId,
        userId: expenseData.userId,
        amount: cashAmount,
        type: "WITHDRAW",
        description: `Gasto: ${expense.description}`,
        method: expenseData.paymentMethod,
        fromCashBox: true,
        expenseId: expense.id,
      });
    }

    return expense;
  } catch (error: any) {
    throw new Error(`Error creating expense: ${error.message}`);
  }
};



