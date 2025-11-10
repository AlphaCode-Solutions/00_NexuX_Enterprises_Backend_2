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

interface VehicleInput {
  brand: string;
  model: string;
  year: number;
  color: string;
  vin?: string;
  licensePlate?: string;
  mileage?: number;
  price: number;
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
  entityId: string;
  userId: string;
}

export const createVehicleController = async (vehicleData: VehicleInput) => {
  try {
    // Convertir arrays a JSON strings para SQLite
    const featuresJson = vehicleData.features ? JSON.stringify(vehicleData.features) : null;
    const imagesJson = vehicleData.images ? JSON.stringify(vehicleData.images) : null;

    // Manejar campos únicos: convertir vacíos a null
    const vinValue = vehicleData.vin && vehicleData.vin.trim() !== '' ? vehicleData.vin : null;
    const licensePlateValue = vehicleData.licensePlate && vehicleData.licensePlate.trim() !== '' ? vehicleData.licensePlate : null;

    // Verificar que VIN no exista si se proporciona
    if (vinValue) {
      const existingVehicle = await prisma.vehicle.findFirst({
        where: {
          vin: vinValue,
          deletedAt: null,
        },
      });
      
      if (existingVehicle) {
        throw new Error(`El VIN ${vinValue} ya existe en otro vehículo`);
      }
    }

    // Verificar que la patente no exista si se proporciona
    if (licensePlateValue) {
      const existingVehicle = await prisma.vehicle.findFirst({
        where: {
          licensePlate: licensePlateValue,
          deletedAt: null,
        },
      });
      
      if (existingVehicle) {
        throw new Error(`La patente ${licensePlateValue} ya existe en otro vehículo`);
      }
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        brand: vehicleData.brand,
        model: vehicleData.model,
        year: vehicleData.year,
        color: vehicleData.color,
        vin: vinValue,
        licensePlate: licensePlateValue,
        mileage: vehicleData.mileage,
        price: vehicleData.price,
        costPrice: vehicleData.costPrice,
        status: vehicleData.status || "available",
        fuelType: vehicleData.fuelType,
        transmission: vehicleData.transmission,
        bodyType: vehicleData.bodyType,
        doors: vehicleData.doors,
        engine: vehicleData.engine,
        features: featuresJson,
        description: vehicleData.description,
        images: imagesJson,
        branch: normalizeBranchName(vehicleData.branch),
        vehicleType: vehicleData.vehicleType,
        entityId: vehicleData.entityId,
        userId: vehicleData.userId,
      },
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
    throw new Error(`Error creating vehicle: ${error.message}`);
  }
};

