import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export const calculateNetProfit = async (entityId: string, year: number, month?: number, branch?: string) => {
  try {
    let startDate: Date;
    let endDate: Date;

    if (month) {
      // Análisis mensual
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0, 23, 59, 59);
    } else {
      // Análisis anual
      startDate = new Date(year, 0, 1);
      endDate = new Date(year, 11, 31, 23, 59, 59);
    }

    // 1. INGRESOS: Ventas del período (filtradas por sucursal si aplica)
    const salesWhere: any = {
      entityId,
      saleDate: {
        gte: startDate,
        lte: endDate,
      },
      deletedAt: null,
    };

    const sales = await prisma.sale.findMany({
      where: salesWhere,
      include: {
        vehicle: {
          include: {
            costs: true,
          },
        },
      },
    });

    // Filtrar ventas por sucursal del vehículo si se especifica
    const filteredSales = branch && branch !== 'all' 
      ? sales.filter(sale => sale.vehicle.branch === branch)
      : sales;

    const totalRevenue = filteredSales.reduce((sum, sale) => {
      return sum + parseFloat(sale.salePrice.toString());
    }, 0);

    // 2. COSTOS DIRECTOS: Costos de los vehículos vendidos
    const directCosts = filteredSales.reduce((sum, sale) => {
      const vehicleCosts = sale.vehicle.costs.reduce((costSum, cost) => {
        return costSum + parseFloat(cost.amount.toString());
      }, 0);
      return sum + vehicleCosts;
    }, 0);

    // 3. GASTOS OPERATIVOS: Gastos del período (filtrados por sucursal si aplica)
    const expensesWhere: any = {
      entityId,
      expenseDate: {
        gte: startDate,
        lte: endDate,
      },
      deletedAt: null,
    };

    // Filtrar gastos por sucursal si se especifica
    if (branch && branch !== 'all') {
      expensesWhere.branch = branch;
    }

    const expenses = await prisma.expense.findMany({
      where: expensesWhere,
    });

    const operatingExpenses = expenses.reduce((sum, expense) => {
      return sum + parseFloat(expense.amount.toString());
    }, 0);

    // 4. CÁLCULOS FINALES
    const grossProfit = totalRevenue - directCosts;
    const netProfit = totalRevenue - directCosts - operatingExpenses;
    const grossMargin = totalRevenue > 0 ? ((grossProfit / totalRevenue) * 100) : 0;
    const netMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100) : 0;

    // 5. DESGLOSE POR VEHÍCULO VENDIDO
    const vehicleBreakdown = filteredSales.map(sale => {
      const vehicleCosts = sale.vehicle.costs.reduce((sum, cost) => {
        return sum + parseFloat(cost.amount.toString());
      }, 0);
      
      const salePrice = parseFloat(sale.salePrice.toString());
      const vehicleProfit = salePrice - vehicleCosts;
      const vehicleMargin = salePrice > 0 ? ((vehicleProfit / salePrice) * 100) : 0;

      return {
        vehicleId: sale.vehicleId,
        vehicle: `${sale.vehicle.brand} ${sale.vehicle.model} ${sale.vehicle.year}`,
        licensePlate: sale.vehicle.licensePlate,
        clientName: sale.clientName,
        salePrice,
        costs: vehicleCosts,
        profit: vehicleProfit,
        margin: parseFloat(vehicleMargin.toFixed(2)),
        saleDate: sale.saleDate,
      };
    });

    // 6. DESGLOSE DE GASTOS POR CATEGORÍA
    const expensesByCategory = expenses.reduce((acc: any, expense) => {
      const category = expense.category;
      const amount = parseFloat(expense.amount.toString());
      acc[category] = (acc[category] || 0) + amount;
      return acc;
    }, {});

    // 7. DESGLOSE POR SUCURSAL
    const salesByBranch = filteredSales.reduce((acc: any, sale) => {
      const branch = sale.vehicle.branch || 'Sin asignar';
      const salePrice = parseFloat(sale.salePrice.toString());
      const costs = sale.vehicle.costs.reduce((sum, cost) => 
        sum + parseFloat(cost.amount.toString()), 0
      );
      
      if (!acc[branch]) {
        acc[branch] = { revenue: 0, costs: 0, sales: 0 };
      }
      
      acc[branch].revenue += salePrice;
      acc[branch].costs += costs;
      acc[branch].sales += 1;
      
      return acc;
    }, {});

    const branchPerformance = Object.entries(salesByBranch).map(([branch, data]: [string, any]) => ({
      branch,
      sales: data.sales,
      revenue: data.revenue,
      costs: data.costs,
      profit: data.revenue - data.costs,
      margin: data.revenue > 0 ? ((( data.revenue - data.costs) / data.revenue) * 100).toFixed(2) : 0,
    }));

    return {
      status: "success",
      result: {
        period: month 
          ? `${new Date(year, month - 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}`
          : `Año ${year}`,
        
        summary: {
          totalRevenue,
          directCosts,
          operatingExpenses,
          grossProfit,
          netProfit,
          grossMargin: parseFloat(grossMargin.toFixed(2)),
          netMargin: parseFloat(netMargin.toFixed(2)),
        },
        
        sales: {
          count: filteredSales.length,
          vehicles: vehicleBreakdown,
        },
        
        expenses: {
          total: operatingExpenses,
          count: expenses.length,
          byCategory: Object.entries(expensesByCategory).map(([category, amount]) => ({
            category,
            amount,
          })),
        },
        
        branches: branchPerformance,
        
        metrics: {
          averageSalePrice: filteredSales.length > 0 ? totalRevenue / filteredSales.length : 0,
          averageProfit: filteredSales.length > 0 ? netProfit / filteredSales.length : 0,
          costPerUnit: filteredSales.length > 0 ? directCosts / filteredSales.length : 0,
          expensePerUnit: filteredSales.length > 0 ? operatingExpenses / filteredSales.length : 0,
        },
      },
    };
  } catch (error: any) {
    throw new Error(`Error calculating net profit: ${error.message}`);
  }
};

