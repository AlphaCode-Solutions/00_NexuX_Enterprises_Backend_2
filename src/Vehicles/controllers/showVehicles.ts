import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export const getAllVehiclesController = async (entityId: string, filters?: {
  status?: string;
  brand?: string;
  year?: number;
  minPrice?: number;
  maxPrice?: number;
}) => {
  try {
    const whereClause: any = {
      entityId,
      deletedAt: null,
    };

    if (filters?.status) {
      whereClause.status = filters.status;
    }

    if (filters?.brand) {
      whereClause.brand = {
        contains: filters.brand,
        mode: 'insensitive',
      };
    }

    if (filters?.year) {
      whereClause.year = filters.year;
    }

    if (filters?.minPrice || filters?.maxPrice) {
      whereClause.price = {};
      if (filters.minPrice) {
        whereClause.price.gte = filters.minPrice;
      }
      if (filters.maxPrice) {
        whereClause.price.lte = filters.maxPrice;
      }
    }

    const vehicles = await prisma.vehicle.findMany({
      where: whereClause,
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Parsear JSON strings de vuelta a arrays
    const vehiclesResponse = vehicles.map(vehicle => ({
      ...vehicle,
      features: vehicle.features ? JSON.parse(vehicle.features) : [],
      images: vehicle.images ? JSON.parse(vehicle.images) : [],
    }));

    return vehiclesResponse;
  } catch (error: any) {
    throw new Error(`Error fetching vehicles: ${error.message}`);
  }
};

export const getVehicleByIdController = async (vehicleId: string) => {
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: {
        id: vehicleId,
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

    if (!vehicle) {
      throw new Error("Vehicle not found");
    }

    // Parsear JSON strings de vuelta a arrays
    const vehicleResponse = {
      ...vehicle,
      features: vehicle.features ? JSON.parse(vehicle.features) : [],
      images: vehicle.images ? JSON.parse(vehicle.images) : [],
    };

    return vehicleResponse;
  } catch (error: any) {
    throw new Error(`Error fetching vehicle: ${error.message}`);
  }
};



