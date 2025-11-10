import { PrismaClient, Prisma } from "../../generated/prisma";
import { recalculateVehicleFinancials } from "../../utils/vehicleFinancials";

const prisma = new PrismaClient();

interface VehicleCostInput {
  vehicleId: string;
  costType: string; // purchase, repair, bodywork, documentation, transport, commission, other
  description: string;
  amount: number;
  costDate?: Date | string;
  vendor?: string;
  invoiceNumber?: string;
  notes?: string;
  entityId: string;
  userId: string;
}

export const createVehicleCostController = async (costData: VehicleCostInput) => {
  try {
    // Verificar que el vehículo existe
    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id: costData.vehicleId,
        entityId: costData.entityId,
        deletedAt: null,
      },
    });

    if (!vehicle) {
      throw new Error("Vehículo no encontrado");
    }

    // Crear el costo
    const cost = await prisma.vehicleCost.create({
      data: {
        vehicleId: costData.vehicleId,
        costType: costData.costType,
        description: costData.description,
        amount: new Prisma.Decimal(costData.amount),
        costDate: costData.costDate ? new Date(costData.costDate) : new Date(),
        vendor: costData.vendor,
        invoiceNumber: costData.invoiceNumber,
        notes: costData.notes,
        entityId: costData.entityId,
        userId: costData.userId,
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
            id: true,
            name_or_social_reason: true,
            email: true,
          },
        },
      },
    });

    await recalculateVehicleFinancials(costData.vehicleId, prisma);

    return cost;
  } catch (error: any) {
    throw new Error(`Error creating vehicle cost: ${error.message}`);
  }
};



