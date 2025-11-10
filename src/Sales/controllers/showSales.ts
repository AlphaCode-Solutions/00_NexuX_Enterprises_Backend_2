import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export const getAllSalesController = async (entityId: string, filters?: {
  transferStatus?: string;
  responsiblePerson?: string;
  priority?: string;
  month?: number;
  year?: number;
}) => {
  try {
    const whereClause: any = {
      entityId,
      deletedAt: null,
    };

    if (filters?.transferStatus) {
      whereClause.transferStatus = filters.transferStatus;
    }

    if (filters?.responsiblePerson) {
      whereClause.responsiblePerson = filters.responsiblePerson;
    }

    if (filters?.priority) {
      whereClause.priority = filters.priority;
    }

    if (filters?.month && filters?.year) {
      const startDate = new Date(filters.year, filters.month - 1, 1);
      const endDate = new Date(filters.year, filters.month, 0);
      
      whereClause.saleDate = {
        gte: startDate,
        lte: endDate,
      };
    }

    const sales = await prisma.sale.findMany({
      where: whereClause,
      include: {
        vehicle: {
          select: {
            id: true,
            brand: true,
            model: true,
            year: true,
            color: true,
            licensePlate: true,
            vin: true,
            vehicleType: true,
          },
        },
        entity: true,
        soldBy: {
          select: {
            id: true,
            name_or_social_reason: true,
            email: true,
          },
        },
        tradeInVehicle: {
          select: {
            id: true,
            brand: true,
            model: true,
            year: true,
            color: true,
            licensePlate: true,
            price: true,
          },
        },
      },
      orderBy: {
        saleDate: 'desc',
      },
    });

    return sales;
  } catch (error: any) {
    throw new Error(`Error fetching sales: ${error.message}`);
  }
};

export const getSaleByIdController = async (saleId: string) => {
  try {
    const sale = await prisma.sale.findUnique({
      where: {
        id: saleId,
      },
      include: {
        vehicle: true,
        entity: true,
        soldBy: {
          select: {
            id: true,
            name_or_social_reason: true,
            email: true,
          },
        },
        tradeInVehicle: {
          select: {
            id: true,
            brand: true,
            model: true,
            year: true,
            color: true,
            licensePlate: true,
            price: true,
          },
        },
      },
    });

    if (!sale) {
      throw new Error("Sale not found");
    }

    return sale;
  } catch (error: any) {
    throw new Error(`Error fetching sale: ${error.message}`);
  }
};
