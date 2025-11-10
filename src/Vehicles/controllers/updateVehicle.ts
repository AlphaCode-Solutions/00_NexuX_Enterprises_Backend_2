import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

// Función para normalizar nombres de sucursal
const normalizeBranchName = (branch: string | null | undefined): string => {
  if (!branch) return 'Sin asignar';
  const branchUpper = branch.toUpperCase().trim();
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

interface VehicleUpdateInput {
  brand?: string;
  model?: string;
  year?: number;
  color?: string;
  vin?: string;
  licensePlate?: string;
  mileage?: number;
  price?: number;
  costPrice?: number;
  status?: string;
  fuelType?: string;
  transmission?: string;
  bodyType?: string;
  doors?: number;
  engine?: string;
  features?: string[];
  description?: string;
  images?: string[];
  branch?: string;
  vehicleType?: string;
}

export const updateVehicleController = async (
  vehicleId: string,
  updateData: VehicleUpdateInput
) => {
  try {
    // Convertir arrays a JSON strings para SQLite si están presentes
    const dataToUpdate: any = { ...updateData };
    
    // Manejar campos únicos: solo actualizar si tienen valor y no están vacíos
    if (updateData.vin !== undefined) {
      if (updateData.vin && updateData.vin.trim() !== '') {
        // Verificar que el VIN no exista en otro vehículo
        const existingVehicle = await prisma.vehicle.findFirst({
          where: {
            vin: updateData.vin,
            id: { not: vehicleId },
            deletedAt: null,
          },
        });
        
        if (existingVehicle) {
          throw new Error(`El VIN ${updateData.vin} ya existe en otro vehículo`);
        }
        dataToUpdate.vin = updateData.vin;
      } else {
        // Si está vacío, establecer como null
        dataToUpdate.vin = null;
      }
    }

    if (updateData.licensePlate !== undefined) {
      if (updateData.licensePlate && updateData.licensePlate.trim() !== '') {
        // Verificar que la patente no exista en otro vehículo
        const existingVehicle = await prisma.vehicle.findFirst({
          where: {
            licensePlate: updateData.licensePlate,
            id: { not: vehicleId },
            deletedAt: null,
          },
        });
        
        if (existingVehicle) {
          throw new Error(`La patente ${updateData.licensePlate} ya existe en otro vehículo`);
        }
        dataToUpdate.licensePlate = updateData.licensePlate;
      } else {
        // Si está vacía, establecer como null
        dataToUpdate.licensePlate = null;
      }
    }
    
    if (updateData.features) {
      dataToUpdate.features = JSON.stringify(updateData.features);
    }
    
    if (updateData.images) {
      dataToUpdate.images = JSON.stringify(updateData.images);
    }

    // Normalizar nombre de sucursal si se está actualizando
    if (updateData.branch !== undefined) {
      dataToUpdate.branch = normalizeBranchName(updateData.branch);
    }

    const vehicle = await prisma.vehicle.update({
      where: {
        id: vehicleId,
      },
      data: dataToUpdate,
      include: {
        entity: true,
        createdBy: {
          select: {
            id: true,
            name_or_social_reason: true,
            email: true,
          },
        },
      },
    });

    // Parsear JSON strings de vuelta a arrays
    const vehicleResponse = {
      ...vehicle,
      features: vehicle.features ? JSON.parse(vehicle.features) : [],
      images: vehicle.images ? JSON.parse(vehicle.images) : [],
    };

    return vehicleResponse;
  } catch (error: any) {
    throw new Error(`Error updating vehicle: ${error.message}`);
  }
};

