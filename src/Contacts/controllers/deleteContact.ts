import { PrismaClient } from "../../generated/prisma";
import { newDeletedRecord } from "../../utils/newDeletedRecord";

const prisma = new PrismaClient();

export const deleteContactController = async (contactId: string) => {
  try {
    await newDeletedRecord(prisma, 'Contact', contactId);
  } catch (error: any) {
    throw new Error(`Error deleting contact: ${error.message}`);
  }
};

