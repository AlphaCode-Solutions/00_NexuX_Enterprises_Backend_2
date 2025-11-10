import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export const deleteVehicleController = async (vehicleId: string) => {
  try {
    // Soft delete - actualizar deletedAt
    const vehicle = await prisma.vehicle.update({
      where: {
        id: vehicleId,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    return vehicle;
  } catch (error: any) {
    throw new Error(`Error deleting vehicle: ${error.message}`);
  }
};

export const hardDeleteVehicleController = async (vehicleId: string) => {
  try {
    // Hard delete - eliminar permanentemente
    const vehicle = await prisma.vehicle.delete({
      where: {
        id: vehicleId,
      },
    });

    return vehicle;
  } catch (error: any) {
    throw new Error(`Error permanently deleting vehicle: ${error.message}`);
  }
};



