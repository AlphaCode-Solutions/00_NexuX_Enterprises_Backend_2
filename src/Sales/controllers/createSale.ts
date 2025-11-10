import { PrismaClient, Prisma } from "../../generated/prisma";
import { recalculateVehicleFinancials } from "../../utils/vehicleFinancials";

const prisma = new PrismaClient();
const DEFAULT_COMMISSION_AMOUNT = new Prisma.Decimal(250000);

interface SaleInput {
  vehicleId: string;
  clientName: string;
  clientEmail?: string;
  clientPhone: string;
  clientAddress?: string;
  salePrice: number;
  transferAmount?: number;
  paymentMethod: string;
  downPayment?: number;
  installments?: number;
  installmentAmount?: number;
  notes?: string;
  
  // Campos de gestoría
  registrationOffice?: string;
  registrationNumber?: string;
  financingStatus?: string;
  outstandingAmount?: number;
  outstandingDate?: string | Date; // Puede venir como string o Date
  seller?: string;
  verificationStatus?: string;
  transferStatus?: string;
  responsiblePerson?: string;
  priority?: string;
  
  // Permuta
  hasTradeIn?: boolean;
  tradeInBrand?: string;
  tradeInModel?: string;
  tradeInYear?: number;
  tradeInLicensePlate?: string;
  tradeInColor?: string;
  tradeInMileage?: number;
  tradeInValue?: number;
  
  entityId: string;
  userId: string;
}

export const createSaleController = async (saleData: SaleInput) => {
  // Usar transacción para garantizar consistencia
  return await prisma.$transaction(async (tx) => {
    // Verificar que el vehículo existe y está disponible
    const vehicle = await tx.vehicle.findFirst({
      where: {
        id: saleData.vehicleId,
        entityId: saleData.entityId,
        deletedAt: null,
      },
    });

    if (!vehicle) {
      throw new Error("Vehículo no encontrado");
    }

    if (vehicle.status !== "available") {
      throw new Error("El vehículo no está disponible para la venta");
    }

    // Si hay permuta, crear o buscar el vehículo de permuta
    let tradeInVehicleId: string | undefined;
    if (saleData.hasTradeIn && saleData.tradeInBrand && saleData.tradeInModel && saleData.tradeInYear) {
      // Determinar tipo de vehículo basado en la marca
      const getVehicleType = (brand: string): string => {
        const brand_upper = brand.toUpperCase();
        const motorcycleBrands = ['HONDA', 'YAMAHA', 'SUZUKI', 'KAWASAKI'];
        const truckBrands = ['FORD', 'CHEVROLET', 'TOYOTA', 'VOLKSWAGEN', 'NISSAN', 'RENAULT', 'FIAT', 'MERCEDES'];
        
        if (motorcycleBrands.includes(brand_upper)) return 'moto';
        // Por defecto camionetas si es marca de trabajo, sino auto
        return 'auto';
      };

      // Verificar si ya existe un vehículo con esa patente
      let tradeInVehicle;
      
      if (saleData.tradeInLicensePlate && saleData.tradeInLicensePlate.trim() !== '') {
        // Buscar vehículo con esa patente (sin importar el estado o deletedAt)
        tradeInVehicle = await tx.vehicle.findFirst({
          where: {
            licensePlate: saleData.tradeInLicensePlate,
            entityId: saleData.entityId,
          },
          orderBy: {
            createdAt: 'desc', // El más reciente
          },
        });
      }

      if (tradeInVehicle) {
        // SI EXISTE: Actualizar el vehículo existente
        // Cambiar estado a disponible y actualizar datos
        tradeInVehicle = await tx.vehicle.update({
          where: { id: tradeInVehicle.id },
          data: {
            status: 'available', // Volver a disponible
            price: saleData.tradeInValue || tradeInVehicle.price,
            costPrice: saleData.tradeInValue || tradeInVehicle.costPrice,
            mileage: saleData.tradeInMileage || tradeInVehicle.mileage,
            branch: vehicle.branch, // Actualizar sucursal
            deletedAt: null, // Restaurar si estaba eliminado
            // Agregar nueva procedencia sin borrar la anterior
            procedencia: tradeInVehicle.procedencia 
              ? `${tradeInVehicle.procedencia}; Permuta de ${vehicle.brand} ${vehicle.model} (${vehicle.licensePlate || 'N/A'})`
              : `Permuta de ${vehicle.brand} ${vehicle.model} - Patente: ${vehicle.licensePlate || 'N/A'}`,
            updatedAt: new Date(),
          },
        });

        // El historial se construye automáticamente desde las ventas y costos
        // No es necesario crear registro manual de reingreso
      } else {
        // NO EXISTE: Crear vehículo nuevo
        tradeInVehicle = await tx.vehicle.create({
          data: {
            brand: saleData.tradeInBrand,
            model: saleData.tradeInModel,
            year: saleData.tradeInYear,
            color: saleData.tradeInColor || 'No especificado',
            licensePlate: saleData.tradeInLicensePlate || null,
            mileage: saleData.tradeInMileage || 0,
            price: saleData.tradeInValue || 0,
            costPrice: saleData.tradeInValue || 0,
            status: 'available',
            vehicleType: getVehicleType(saleData.tradeInBrand),
            branch: vehicle.branch,
            procedencia: `Permuta de ${vehicle.brand} ${vehicle.model} - Patente: ${vehicle.licensePlate || 'N/A'}`,
            entityId: saleData.entityId,
            userId: saleData.userId,
          },
        });

        // El historial se construye automáticamente desde las ventas y costos
        // No es necesario crear registro manual
      }

      tradeInVehicleId = tradeInVehicle.id;
    }

    // Crear la venta
    const sale = await tx.sale.create({
      data: {
        vehicleId: saleData.vehicleId,
        clientName: saleData.clientName,
        clientEmail: saleData.clientEmail,
        clientPhone: saleData.clientPhone,
        clientAddress: saleData.clientAddress,
        salePrice: saleData.salePrice,
        transferAmount: saleData.transferAmount ? new Prisma.Decimal(saleData.transferAmount) : undefined,
        paymentMethod: saleData.paymentMethod,
        downPayment: saleData.downPayment,
        installments: saleData.installments,
        installmentAmount: saleData.installmentAmount,
        notes: saleData.notes,
        
        // Campos de gestoría
        registrationOffice: saleData.registrationOffice,
        registrationNumber: saleData.registrationNumber,
        financingStatus: saleData.financingStatus || "NO",
        outstandingAmount: saleData.outstandingAmount,
        outstandingDate: saleData.outstandingDate 
          ? (typeof saleData.outstandingDate === 'string' && saleData.outstandingDate.trim() !== '' 
              ? new Date(saleData.outstandingDate) 
              : (saleData.outstandingDate instanceof Date ? saleData.outstandingDate : null))
          : null,
        seller: saleData.seller,
        verificationStatus: saleData.verificationStatus,
        transferStatus: saleData.transferStatus || "PENDIENTE",
        responsiblePerson: saleData.responsiblePerson,
        priority: saleData.priority || "NORMAL",
        
        // Permuta
        hasTradeIn: saleData.hasTradeIn || false,
        tradeInVehicleId: tradeInVehicleId,
        tradeInDescription: saleData.hasTradeIn 
          ? `${saleData.tradeInBrand} ${saleData.tradeInModel} ${saleData.tradeInYear} - ${saleData.tradeInLicensePlate || 'Sin patente'}`
          : null,
        tradeInValue: saleData.tradeInValue,
        
        entityId: saleData.entityId,
        userId: saleData.userId,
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
        tradeInVehicle: true,
      },
    });

    // Calcular y registrar comisión para el vendedor
    const seller = await tx.user.findUnique({
      where: { id: saleData.userId },
      select: {
        commissionRate: true,
        commissionAmount: true,
        name_or_social_reason: true,
      },
    });

    let commissionRate = new Prisma.Decimal(0);
    let commissionAmount = DEFAULT_COMMISSION_AMOUNT;

    const salePrice = new Prisma.Decimal(saleData.salePrice);

    if (seller?.commissionRate && !seller.commissionRate.equals(0)) {
      commissionRate = seller.commissionRate;
      commissionAmount = salePrice.mul(commissionRate).div(100);
    }

    if (seller?.commissionAmount && !seller.commissionAmount.equals(0)) {
      commissionAmount = seller.commissionAmount;
      if (commissionRate.equals(0)) {
        // Mantener registro de que se utilizó comisión fija
        commissionRate = new Prisma.Decimal(0);
      }
    }

    if (commissionAmount && !commissionAmount.equals(0)) {
      await tx.commission.create({
        data: {
          saleId: sale.id,
          sellerId: saleData.userId,
          commissionRate,
          commissionAmount,
          entityId: saleData.entityId,
          notes: `Comisión generada automáticamente para ${seller?.name_or_social_reason || 'vendedor'}`,
        },
      });
    }

    // Actualizar el estado del vehículo a "sold"
    await tx.vehicle.update({
      where: {
        id: saleData.vehicleId,
      },
      data: {
        status: "sold",
        updatedAt: new Date(),
      },
    });

    const saleWithRelations = await tx.sale.findUnique({
      where: { id: sale.id },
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
        tradeInVehicle: true,
        commissions: true,
      },
    });

    await recalculateVehicleFinancials(saleData.vehicleId, tx);

    return saleWithRelations;
  });
};
