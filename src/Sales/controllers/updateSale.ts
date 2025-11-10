import { PrismaClient, Prisma } from "../../generated/prisma";
import { recalculateVehicleFinancials } from "../../utils/vehicleFinancials";

const prisma = new PrismaClient();

interface SaleUpdateInput {
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  salePrice?: number;
  transferAmount?: number;
  paymentMethod?: string;
  downPayment?: number;
  installments?: number;
  installmentAmount?: number;
  notes?: string;
  
  // Campos de gestoría
  registrationOffice?: string;
  registrationNumber?: string;
  financingStatus?: string;
  outstandingAmount?: number;
  outstandingDate?: Date;
  seller?: string;
  tradeInVehicle?: string;
  tradeInPlate?: string;
  verificationStatus?: string;
  transferStatus?: string;
  responsiblePerson?: string;
  priority?: string;
}

export const updateSaleController = async (
  saleId: string,
  updateData: SaleUpdateInput
) => {
  try {
    // Procesar datos antes de actualizar
    const processedData: any = { ...updateData };
    
    // Manejar outstandingDate
    if (updateData.outstandingDate !== undefined) {
      if (updateData.outstandingDate && updateData.outstandingDate.toString().trim() !== '') {
        processedData.outstandingDate = new Date(updateData.outstandingDate);
      } else {
        processedData.outstandingDate = null;
      }
    }

    if (updateData.salePrice !== undefined) {
      processedData.salePrice = new Prisma.Decimal(updateData.salePrice);
    }

    if (updateData.transferAmount !== undefined) {
      processedData.transferAmount = updateData.transferAmount !== null
        ? new Prisma.Decimal(updateData.transferAmount)
        : new Prisma.Decimal(0);
    }

    const sale = await prisma.sale.update({
      where: {
        id: saleId,
      },
      data: processedData,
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
        commissions: true,
      },
    });

    await recalculateVehicleFinancials(sale.vehicleId, prisma);

    return sale;
  } catch (error: any) {
    throw new Error(`Error updating sale: ${error.message}`);
  }
};
