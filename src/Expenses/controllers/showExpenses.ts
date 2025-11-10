import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

// Función para normalizar nombres de sucursal (misma que en dashboard)
const normalizeBranchName = (branch: string | null | undefined): string => {
  if (!branch) return 'Sin asignar';
  
  const branchUpper = branch.toUpperCase().trim();
  
  // Mapeo de variaciones a nombres correctos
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

export const getAllExpenses = async (entityId: string, filters?: any) => {
  try {
    const where: any = {
      entityId,
      deletedAt: null,
    };

    // Filtros opcionales
    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.branch) {
      // Normalizar el nombre de sucursal para la búsqueda
      const normalizedBranch = normalizeBranchName(filters.branch);
      where.branch = normalizedBranch;
    }

    if (filters?.vehicleId) {
      where.vehicleId = filters.vehicleId;
    }

    if (filters?.month && filters?.year) {
      const firstDay = new Date(filters.year, filters.month - 1, 1);
      const lastDay = new Date(filters.year, filters.month, 0, 23, 59, 59);
      
      where.expenseDate = {
        gte: firstDay,
        lte: lastDay,
      };
    } else if (filters?.year) {
      const firstDay = new Date(filters.year, 0, 1);
      const lastDay = new Date(filters.year, 11, 31, 23, 59, 59);
      
      where.expenseDate = {
        gte: firstDay,
        lte: lastDay,
      };
    }

    const expenses = await prisma.expense.findMany({
      where,
      include: {
        registeredBy: {
          select: {
            name_or_social_reason: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            brand: true,
            model: true,
            licensePlate: true,
          },
        },
      },
      orderBy: {
        expenseDate: 'desc',
      },
    });

    return expenses;
  } catch (error: any) {
    throw new Error(`Error fetching expenses: ${error.message}`);
  }
};

export const getExpensesSummary = async (entityId: string, year: number, month?: number) => {
  try {
    let startDate: Date;
    let endDate: Date;

    if (month) {
      // Resumen mensual
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0, 23, 59, 59);
    } else {
      // Resumen anual
      startDate = new Date(year, 0, 1);
      endDate = new Date(year, 11, 31, 23, 59, 59);
    }

    const expenses = await prisma.expense.findMany({
      where: {
        entityId,
        expenseDate: {
          gte: startDate,
          lte: endDate,
        },
        deletedAt: null,
      },
    });

    // Calcular totales
    const total = expenses.reduce((sum, exp) => {
      return sum + parseFloat(exp.amount.toString());
    }, 0);

    // Agrupar por categoría
    const byCategory = expenses.reduce((acc: any, exp) => {
      const category = exp.category;
      const amount = parseFloat(exp.amount.toString());
      acc[category] = (acc[category] || 0) + amount;
      return acc;
    }, {});

    // Agrupar por sucursal
    const byBranch = expenses.reduce((acc: any, exp) => {
      const branch = exp.branch || 'general';
      const amount = parseFloat(exp.amount.toString());
      acc[branch] = (acc[branch] || 0) + amount;
      return acc;
    }, {});

    return {
      total,
      count: expenses.length,
      byCategory: Object.entries(byCategory).map(([category, amount]) => ({
        category,
        amount,
      })),
      byBranch: Object.entries(byBranch).map(([branch, amount]) => ({
        branch,
        amount,
      })),
    };
  } catch (error: any) {
    throw new Error(`Error fetching expenses summary: ${error.message}`);
  }
};

export const getExpenseById = async (expenseId: string) => {
  try {
    const expense = await prisma.expense.findUnique({
      where: {
        id: expenseId,
      },
      include: {
        registeredBy: {
          select: {
            name_or_social_reason: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            brand: true,
            model: true,
            licensePlate: true,
          },
        },
      },
    });

    if (!expense) {
      throw new Error("Gasto no encontrado");
    }

    return expense;
  } catch (error: any) {
    throw new Error(`Error fetching expense: ${error.message}`);
  }
};



