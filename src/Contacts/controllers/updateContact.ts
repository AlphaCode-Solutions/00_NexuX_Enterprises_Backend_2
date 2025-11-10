import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

interface ContactUpdateInput {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  label?: string;
  contactType?: string;
  interestVehicleLicensePlate?: string;
  interestVehicleBrand?: string;
  interestVehicleModel?: string;
  interestVehicleYear?: number;
  tradeInBrand?: string;
  tradeInModel?: string;
  tradeInYear?: number;
  tradeInProposedPrice?: number;
  notes?: string;
  lastContactDate?: string;
  nextFollowUpDate?: string;
  branch?: string;
}

export const updateContactController = async (contactId: string, updateData: ContactUpdateInput) => {
  try {
    const data: any = { ...updateData };
    
    if (updateData.lastContactDate) {
      data.lastContactDate = new Date(updateData.lastContactDate);
    }
    if (updateData.nextFollowUpDate) {
      data.nextFollowUpDate = new Date(updateData.nextFollowUpDate);
    }

    const contact = await prisma.contact.update({
      where: { id: contactId },
      data,
      include: {
        createdBy: {
          select: {
            name_or_social_reason: true,
          },
        },
      },
    });

    return contact;
  } catch (error: any) {
    throw new Error(`Error updating contact: ${error.message}`);
  }
};

