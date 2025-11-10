import { PrismaClient } from "../../generated/prisma";
import { resetCashBoxForMonth } from "../../utils/cashBox";

const prisma = new PrismaClient();

export const resetCashBoxController = async (entityId: string, userId: string) => {
  try {
    await resetCashBoxForMonth({ entityId, userId, tx: prisma });
  } catch (error: any) {
    throw new Error(`Error reiniciando caja chica: ${error.message}`);
  }
};


