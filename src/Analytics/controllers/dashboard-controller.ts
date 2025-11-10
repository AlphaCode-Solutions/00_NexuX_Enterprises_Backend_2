import { PrismaClient } from "../../generated/prisma";
import { ensureCashBoxForMonth } from "../../utils/cashBox";

const prisma = new PrismaClient();

// Función para normalizar nombres de sucursal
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

// Función para consolidar grupos de sucursales
const consolidateBranchGroups = (groups: Array<{ branch: string | null; count: number }>) => {
  const consolidated: Record<string, number> = {};
  
  groups.forEach(group => {
    const normalizedBranch = normalizeBranchName(group.branch);
    consolidated[normalizedBranch] = (consolidated[normalizedBranch] || 0) + group.count;
  });
  
  return Object.entries(consolidated).map(([branch, count]) => ({
    branch,
    count,
  }));
};

export const getDashboardStats = async (entityId: string, branch?: string) => {
  try {
    // Construir where base con filtro de sucursal si aplica
    const baseWhere: any = {
      entityId,
      deletedAt: null,
    };

    const expenseWhere: any = {
      entityId,
      deletedAt: null,
    };

    const vehicleFinancialWhere: any = {
      entityId,
      deletedAt: null,
    };

    if (branch && branch !== 'all') {
      // Normalizar el nombre de sucursal para la búsqueda
      const normalizedBranch = normalizeBranchName(branch);
      // Buscar con el nombre normalizado exacto
      baseWhere.branch = normalizedBranch;
      expenseWhere.branch = normalizedBranch;
      vehicleFinancialWhere.branch = normalizedBranch;
    }

    // 1. ESTADÍSTICAS DE STOCK
    const totalVehicles = await prisma.vehicle.count({
      where: baseWhere,
    });

    const availableVehicles = await prisma.vehicle.count({
      where: {
        ...baseWhere,
        status: "available",
      },
    });

    const soldVehicles = await prisma.vehicle.count({
      where: {
        ...baseWhere,
        status: "sold",
      },
    });

    // Stock por tipo
    const vehiclesByType = await prisma.vehicle.groupBy({
      by: ['vehicleType'],
      where: baseWhere,
      _count: {
        id: true,
      },
    });

    // Stock por sucursal
    const vehiclesByBranch = await prisma.vehicle.groupBy({
      by: ['branch'],
      where: {
        ...baseWhere,
        status: 'available',
      },
      _count: {
        id: true,
      },
    });

    // Inversión total en stock
    const stockInvestment = await prisma.vehicle.aggregate({
      where: {
        ...baseWhere,
        status: "available",
      },
      _sum: {
        costPrice: true,
      },
    });

    // 2. ESTADÍSTICAS DE VENTAS
    const currentDate = new Date();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    
    const monthlySales = await prisma.sale.findMany({
      where: {
        entityId,
        saleDate: {
          gte: firstDayOfMonth,
        },
        deletedAt: null,
        ...(branch && branch !== 'all'
          ? {
              vehicle: {
                branch: baseWhere.branch,
              },
            }
          : {}),
      },
      include: {
        vehicle: true,
      },
    });

    const totalMonthlySales = monthlySales.length;
    
    // Calcular ingresos totales del mes
    const monthlyRevenue = monthlySales.reduce((sum, sale) => {
      return sum + parseFloat(sale.salePrice.toString());
    }, 0);

    // 3. VENTAS POR SUCURSAL (del mes actual)
    const salesByBranch: { [key: string]: number } = {};
    monthlySales.forEach(sale => {
      const branch = sale.vehicle.branch || 'Sin asignar';
      salesByBranch[branch] = (salesByBranch[branch] || 0) + 1;
    });

    // 4. VENTAS POR TIPO DE VEHÍCULO (del mes actual)
    const salesByType: { [key: string]: number } = {};
    monthlySales.forEach(sale => {
      const type = sale.vehicle.vehicleType || 'Sin tipo';
      salesByType[type] = (salesByType[type] || 0) + 1;
    });

    // 5. GESTORIA - Transferencias pendientes
    const pendingTransfers = await prisma.sale.count({
      where: {
        entityId,
        transferStatus: { not: "TRANSFE RETIRADA" },
        deletedAt: null,
      },
    });

    const urgentSales = await prisma.sale.count({
      where: {
        entityId,
        priority: "URGENTE",
        deletedAt: null,
      },
    });

    // 6. VENTAS RECIENTES
    const recentSales = await prisma.sale.findMany({
      where: {
        entityId,
        deletedAt: null,
      },
      include: {
        vehicle: {
          select: {
            brand: true,
            model: true,
            year: true,
            licensePlate: true,
          },
        },
        soldBy: {
          select: {
            name_or_social_reason: true,
          },
        },
      },
      orderBy: {
        saleDate: 'desc',
      },
      take: 5,
    });

    // 7. VEHÍCULOS CON MÁS TIEMPO EN STOCK
    const slowMovingVehicles = await prisma.vehicle.findMany({
      where: {
        entityId,
        status: "available",
        deletedAt: null,
        createdAt: {
          lte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Más de 90 días
        },
      },
      select: {
        id: true,
        brand: true,
        model: true,
        year: true,
        licensePlate: true,
        price: true,
        branch: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
      take: 5,
    });

    // 8. TOP VENDEDORES DEL MES
    const sellerPerformance = await prisma.sale.groupBy({
      by: ['seller'],
      where: {
        entityId,
        saleDate: {
          gte: firstDayOfMonth,
        },
        deletedAt: null,
        ...(branch && branch !== 'all'
          ? {
              vehicle: {
                branch: baseWhere.branch,
              },
            }
          : {}),
      },
      _count: {
        id: true,
      },
      _sum: {
        salePrice: true,
      },
    });

    const topSellers = sellerPerformance
      .filter(s => s.seller)
      .sort((a, b) => b._count.id - a._count.id)
      .slice(0, 5)
      .map(s => ({
        seller: s.seller,
        sales: s._count.id,
        revenue: parseFloat((s._sum.salePrice || 0).toString()),
      }));

    const vehicleFinancials = await prisma.vehicle.aggregate({
      where: vehicleFinancialWhere,
      _sum: {
        totalRevenue: true,
        totalCosts: true,
        netProfit: true,
        totalExpenses: true,
      },
    });

    const monthlyExpensesAgg = await prisma.expense.aggregate({
      where: {
        ...expenseWhere,
        expenseDate: {
          gte: firstDayOfMonth,
          lte: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59),
        },
      },
      _sum: {
        amount: true,
        cashAmount: true,
        transferAmount: true,
      },
      _count: { id: true },
    });

    const monthlyBudgets = await prisma.budget.groupBy({
      by: ['status'],
      where: {
        entityId,
        deletedAt: null,
        scheduledDate: {
          gte: firstDayOfMonth,
          lte: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59),
        },
      },
      _sum: {
        amount: true,
        cashAmount: true,
        transferAmount: true,
      },
      _count: { id: true },
    });

    const pendingBudgets = await prisma.budget.findMany({
      where: {
        entityId,
        deletedAt: null,
        status: { in: ['pending', 'approved'] },
      },
      orderBy: {
        scheduledDate: 'asc',
      },
      take: 5,
      select: {
        id: true,
        title: true,
        amount: true,
        paymentMethod: true,
        status: true,
        scheduledDate: true,
        cashAmount: true,
        transferAmount: true,
      },
    });

    const topProfitableVehiclesRaw = await prisma.vehicle.findMany({
      where: {
        ...vehicleFinancialWhere,
        status: 'sold',
      },
      orderBy: {
        netProfit: 'desc',
      },
      take: 20,
      select: {
        id: true,
        brand: true,
        model: true,
        year: true,
        licensePlate: true,
        totalRevenue: true,
        totalCosts: true,
        netProfit: true,
      },
    });

    const topProfitableVehicles = topProfitableVehiclesRaw
      .filter(vehicle => vehicle.netProfit !== null)
      .slice(0, 5);

    const cashBox = await ensureCashBoxForMonth({ entityId, date: currentDate, tx: prisma });

    const cashMovements = await prisma.cashMovement.findMany({
      where: {
        entityId,
        cashBoxId: cashBox.id,
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        type: true,
        amount: true,
        description: true,
        method: true,
        createdAt: true,
      },
    });

    return {
      status: "success",
      result: {
        stock: {
          total: totalVehicles,
          available: availableVehicles,
          sold: soldVehicles,
          byType: vehiclesByType.map(v => ({
            type: v.vehicleType || 'Sin tipo',
            count: v._count.id,
          })),
          byBranch: consolidateBranchGroups(
            vehiclesByBranch.map(v => ({
              branch: v.branch,
              count: v._count.id,
            }))
          ),
          investment: parseFloat((stockInvestment._sum.costPrice || 0).toString()),
          slowMoving: slowMovingVehicles,
        },
        sales: {
          monthlyTotal: totalMonthlySales,
          monthlyRevenue,
          byBranch: consolidateBranchGroups(
            Object.entries(salesByBranch).map(([branch, count]) => ({
              branch,
              count,
            }))
          ),
          byType: Object.entries(salesByType).map(([type, count]) => ({
            type,
            count,
          })),
          recent: recentSales.map(sale => ({
            id: sale.id,
            clientName: sale.clientName,
            vehicle: `${sale.vehicle.brand} ${sale.vehicle.model} ${sale.vehicle.year}`,
            licensePlate: sale.vehicle.licensePlate,
            salePrice: parseFloat(sale.salePrice.toString()),
            saleDate: sale.saleDate,
            seller: sale.soldBy.name_or_social_reason,
            transferStatus: sale.transferStatus,
          })),
          topSellers,
        },
        gestoria: {
          pendingTransfers,
          urgentCases: urgentSales,
        },
        financials: {
          totals: {
            revenue: parseFloat((vehicleFinancials._sum.totalRevenue || 0).toString()),
            costs: parseFloat((vehicleFinancials._sum.totalCosts || 0).toString()),
            profit: parseFloat((vehicleFinancials._sum.netProfit || 0).toString()),
            expenses: parseFloat((vehicleFinancials._sum.totalExpenses || 0).toString()),
          },
          monthly: {
            revenue: monthlyRevenue,
            expenses: parseFloat((monthlyExpensesAgg._sum.amount || 0).toString()),
            cashUsed: parseFloat((monthlyExpensesAgg._sum.cashAmount || 0).toString()),
            transfersUsed: parseFloat((monthlyExpensesAgg._sum.transferAmount || 0).toString()),
            expenseCount: monthlyExpensesAgg._count.id,
          },
          profitLeaders: topProfitableVehicles.map(vehicle => ({
            id: vehicle.id,
            vehicle: `${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
            licensePlate: vehicle.licensePlate,
            revenue: parseFloat((vehicle.totalRevenue || 0).toString()),
            costs: parseFloat((vehicle.totalCosts || 0).toString()),
            profit: parseFloat((vehicle.netProfit || 0).toString()),
          })),
        },
        budgets: {
          monthlySummary: monthlyBudgets.map(group => ({
            status: group.status,
            amount: parseFloat((group._sum.amount || 0).toString()),
            cash: parseFloat((group._sum.cashAmount || 0).toString()),
            transfer: parseFloat((group._sum.transferAmount || 0).toString()),
            count: group._count.id,
          })),
          upcoming: pendingBudgets.map(budget => ({
            id: budget.id,
            title: budget.title,
            amount: parseFloat(budget.amount.toString()),
            paymentMethod: budget.paymentMethod,
            status: budget.status,
            scheduledDate: budget.scheduledDate,
            cashAmount: budget.cashAmount ? parseFloat(budget.cashAmount.toString()) : 0,
            transferAmount: budget.transferAmount ? parseFloat(budget.transferAmount.toString()) : 0,
          })),
          cashBox: {
            id: cashBox.id,
            month: cashBox.month,
            year: cashBox.year,
            openingBalance: parseFloat(cashBox.openingBalance.toString()),
            currentBalance: parseFloat(cashBox.currentBalance.toString()),
            recentMovements: cashMovements.map(mov => ({
              id: mov.id,
              type: mov.type,
              amount: parseFloat(mov.amount.toString()),
              description: mov.description,
              method: mov.method,
              createdAt: mov.createdAt,
            })),
          },
        },
      },
    };
  } catch (error: any) {
    throw new Error(`Error fetching dashboard stats: ${error.message}`);
  }
};

