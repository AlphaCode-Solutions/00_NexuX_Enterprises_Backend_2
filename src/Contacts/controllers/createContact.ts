import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

interface ContactInput {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  label: string;
  contactType: string;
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
  entityId: string;
  userId: string;
}

export const createContactController = async (contactData: ContactInput) => {
  try {
    const contact = await prisma.contact.create({
      data: {
        name: contactData.name,
        phone: contactData.phone,
        email: contactData.email,
        address: contactData.address,
        label: contactData.label || 'seguimiento',
        contactType: contactData.contactType || 'cliente_potencial',
        interestVehicleLicensePlate: contactData.interestVehicleLicensePlate,
        interestVehicleBrand: contactData.interestVehicleBrand,
        interestVehicleModel: contactData.interestVehicleModel,
        interestVehicleYear: contactData.interestVehicleYear,
        tradeInBrand: contactData.tradeInBrand,
        tradeInModel: contactData.tradeInModel,
        tradeInYear: contactData.tradeInYear,
        tradeInProposedPrice: contactData.tradeInProposedPrice,
        notes: contactData.notes,
        lastContactDate: contactData.lastContactDate ? new Date(contactData.lastContactDate) : null,
        nextFollowUpDate: contactData.nextFollowUpDate ? new Date(contactData.nextFollowUpDate) : null,
        branch: contactData.branch,
        entityId: contactData.entityId,
        userId: contactData.userId,
      },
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
    throw new Error(`Error creating contact: ${error.message}`);
  }
};

