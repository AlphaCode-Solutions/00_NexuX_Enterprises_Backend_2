import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export const getAllVehicleCosts = async (entityId: string) => {
  try {
    const costs = await prisma.vehicleCost.findMany({
      where: {
        entityId,
        deletedAt: null,
      },
      include: {
        vehicle: {
          select: {
            brand: true,
            model: true,
            year: true,
            licensePlate: true,
          },
        },
        registeredBy: {
          select: {
            name_or_social_reason: true,
          },
        },
      },
      orderBy: {
        costDate: 'desc',
      },
    });

    return costs;
  } catch (error: any) {
    throw new Error(`Error fetching vehicle costs: ${error.message}`);
  }
};

export const getVehicleCostsByVehicle = async (vehicleId: string, entityId: string) => {
  try {
    const costs = await prisma.vehicleCost.findMany({
      where: {
        vehicleId,
        entityId,
        deletedAt: null,
      },
      include: {
        registeredBy: {
          select: {
            name_or_social_reason: true,
          },
        },
      },
      orderBy: {
        costDate: 'desc',
      },
    });

    // Calcular totales por tipo
    const totalByType = costs.reduce((acc: any, cost) => {
      const type = cost.costType;
      const amount = parseFloat(cost.amount.toString());
      acc[type] = (acc[type] || 0) + amount;
      return acc;
    }, {});

    const totalCosts = costs.reduce((sum, cost) => {
      return sum + parseFloat(cost.amount.toString());
    }, 0);

    return {
      costs,
      summary: {
        total: totalCosts,
        byType: totalByType,
        count: costs.length,
      },
    };
  } catch (error: any) {
    throw new Error(`Error fetching vehicle costs: ${error.message}`);
  }
};

export const getVehicleCostById = async (costId: string) => {
  try {
    const cost = await prisma.vehicleCost.findUnique({
      where: {
        id: costId,
      },
      include: {
        vehicle: {
          select: {
            brand: true,
            model: true,
            year: true,
            licensePlate: true,
          },
        },
        registeredBy: {
          select: {
            name_or_social_reason: true,
          },
        },
      },
    });

    if (!cost) {
      throw new Error("Costo no encontrado");
    }

    return cost;
  } catch (error: any) {
    throw new Error(`Error fetching vehicle cost: ${error.message}`);
  }
};



