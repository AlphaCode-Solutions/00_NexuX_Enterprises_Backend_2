import { PrismaClient } from "../../generated/prisma";
import { ensureCashBoxForMonth } from "../../utils/cashBox";

const prisma = new PrismaClient();

export const getCashBoxSummaryController = async (
  entityId: string,
  date?: Date | string
) => {
  try {
    const targetDate = date ? new Date(date) : new Date();
    const cashBox = await ensureCashBoxForMonth({
      entityId,
      date: targetDate,
      tx: prisma,
    });

    const movements = await prisma.cashMovement.findMany({
      where: {
        entityId,
        cashBoxId: cashBox.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      cashBox,
      movements,
    };
  } catch (error: any) {
    throw new Error(`Error obteniendo resumen de caja: ${error.message}`);
  }
};


