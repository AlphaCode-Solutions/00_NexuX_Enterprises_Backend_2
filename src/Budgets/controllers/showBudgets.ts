import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

interface BudgetFilters {
  status?: string;
  paymentMethod?: string;
  vehicleId?: string;
  month?: number;
  year?: number;
}

export const listBudgetsController = async (
  entityId: string,
  filters?: BudgetFilters
) => {
  try {
    const where: any = {
      entityId,
      deletedAt: null,
    };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.paymentMethod) {
      where.paymentMethod = filters.paymentMethod;
    }

    if (filters?.vehicleId) {
      where.vehicleId = filters.vehicleId;
    }

    if (filters?.month && filters?.year) {
      const start = new Date(filters.year, filters.month - 1, 1);
      const end = new Date(filters.year, filters.month, 0, 23, 59, 59);
      where.scheduledDate = {
        gte: start,
        lte: end,
      };
    } else if (filters?.year) {
      const start = new Date(filters.year, 0, 1);
      const end = new Date(filters.year, 11, 31, 23, 59, 59);
      where.scheduledDate = {
        gte: start,
        lte: end,
      };
    }

    const budgets = await prisma.budget.findMany({
      where,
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
        expense: {
          select: {
            id: true,
            description: true,
            amount: true,
          },
        },
        cashMovements: {
          select: {
            id: true,
            type: true,
            amount: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return budgets;
  } catch (error: any) {
    throw new Error(`Error listing budgets: ${error.message}`);
  }
};


