import { PrismaClient, Prisma } from "../../generated/prisma";
import { recalculateVehicleFinancials } from "../../utils/vehicleFinancials";

const prisma = new PrismaClient();

interface VehicleCostUpdateInput {
  costType?: string;
  description?: string;
  amount?: number;
  costDate?: Date | string;
  vendor?: string;
  invoiceNumber?: string;
  notes?: string;
}

export const updateVehicleCostController = async (
  costId: string,
  updateData: VehicleCostUpdateInput
) => {
  try {
    const previousCost = await prisma.vehicleCost.findUnique({
      where: { id: costId },
      select: { vehicleId: true },
    });

    const dataToUpdate: any = { ...updateData };

    // Convertir fecha si es necesario
    if (updateData.costDate) {
      dataToUpdate.costDate = new Date(updateData.costDate);
    }

    if (updateData.amount !== undefined) {
      dataToUpdate.amount = new Prisma.Decimal(updateData.amount);
    }

    const cost = await prisma.vehicleCost.update({
      where: {
        id: costId,
      },
      data: {
        ...dataToUpdate,
        updatedAt: new Date(),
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

    if (previousCost?.vehicleId) {
      await recalculateVehicleFinancials(previousCost.vehicleId, prisma);
    }

    return cost;
  } catch (error: any) {
    throw new Error(`Error updating vehicle cost: ${error.message}`);
  }
};



