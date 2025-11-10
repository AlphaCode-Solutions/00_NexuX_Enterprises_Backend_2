import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export const deleteBudgetController = async (budgetId: string) => {
  try {
    const budget = await prisma.budget.update({
      where: { id: budgetId },
      data: {
        deletedAt: new Date(),
      },
    });

    return budget;
  } catch (error: any) {
    throw new Error(`Error deleting budget: ${error.message}`);
  }
};


