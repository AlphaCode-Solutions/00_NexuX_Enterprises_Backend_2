import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

interface MovementFilters {
  type?: string;
  month?: number;
  year?: number;
}

export const listCashMovementsController = async (
  entityId: string,
  filters?: MovementFilters
) => {
  try {
    const where: any = {
      entityId,
    };

    if (filters?.type) {
      where.type = filters.type;
    }

    if (filters?.month && filters?.year) {
      const start = new Date(filters.year, filters.month - 1, 1);
      const end = new Date(filters.year, filters.month, 0, 23, 59, 59);
      where.createdAt = {
        gte: start,
        lte: end,
      };
    } else if (filters?.year) {
      const start = new Date(filters.year, 0, 1);
      const end = new Date(filters.year, 11, 31, 23, 59, 59);
      where.createdAt = {
        gte: start,
        lte: end,
      };
    }

    const movements = await prisma.cashMovement.findMany({
      where,
      include: {
        budget: {
          select: {
            id: true,
            title: true,
          },
        },
        expense: {
          select: {
            id: true,
            description: true,
          },
        },
        performedBy: {
          select: {
            id: true,
            name_or_social_reason: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return movements;
  } catch (error: any) {
    throw new Error(`Error listando movimientos de caja: ${error.message}`);
  }
};


