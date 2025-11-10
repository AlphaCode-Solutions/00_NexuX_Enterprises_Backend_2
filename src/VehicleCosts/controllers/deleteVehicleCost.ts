import { PrismaClient } from "../../generated/prisma";
import { recalculateVehicleFinancials } from "../../utils/vehicleFinancials";

const prisma = new PrismaClient();

export const deleteVehicleCostController = async (costId: string) => {
  try {
    const previous = await prisma.vehicleCost.findUnique({
      where: { id: costId },
      select: { vehicleId: true },
    });

    const cost = await prisma.vehicleCost.update({
      where: {
        id: costId,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    if (previous?.vehicleId) {
      await recalculateVehicleFinancials(previous.vehicleId, prisma);
    }

    return cost;
  } catch (error: any) {
    throw new Error(`Error deleting vehicle cost: ${error.message}`);
  }
};

export const hardDeleteVehicleCostController = async (costId: string) => {
  try {
    const previous = await prisma.vehicleCost.findUnique({
      where: { id: costId },
      select: { vehicleId: true },
    });

    const cost = await prisma.vehicleCost.delete({
      where: {
        id: costId,
      },
    });

    if (previous?.vehicleId) {
      await recalculateVehicleFinancials(previous.vehicleId, prisma);
    }

    return cost;
  } catch (error: any) {
    throw new Error(`Error permanently deleting vehicle cost: ${error.message}`);
  }
};



