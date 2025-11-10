import { Prisma, PrismaClient } from "../generated/prisma";

const prisma = new PrismaClient();

type PrismaInstance = PrismaClient | Prisma.TransactionClient;

const decimalToNumber = (value: Prisma.Decimal | null | undefined): number => {
  if (!value) return 0;
  return parseFloat(value.toString());
};

export const recalculateVehicleFinancials = async (
  vehicleId: string,
  client?: PrismaInstance
) => {
  const db = client ?? prisma;

  const vehicle = await db.vehicle.findUnique({
    where: { id: vehicleId },
    select: {
      costPrice: true,
    },
  });

  if (!vehicle) return;

  const [expenseAgg, costAgg, saleAgg, commissionAgg] = await Promise.all([
    db.expense.aggregate({
      _sum: { amount: true },
      where: { vehicleId, deletedAt: null },
    }),
    db.vehicleCost.aggregate({
      _sum: { amount: true },
      where: { vehicleId, deletedAt: null },
    }),
    db.sale.aggregate({
      _sum: { salePrice: true, transferAmount: true },
      where: { vehicleId, deletedAt: null },
    }),
    db.commission.aggregate({
      _sum: { commissionAmount: true },
      where: { sale: { vehicleId, deletedAt: null } },
    }),
  ]);

  const purchaseCost = decimalToNumber(vehicle.costPrice);
  const expenses = decimalToNumber(expenseAgg._sum?.amount);
  const directCosts = decimalToNumber(costAgg._sum?.amount);
  const commissions = decimalToNumber(commissionAgg._sum?.commissionAmount);
  const saleRevenue = decimalToNumber(saleAgg._sum?.salePrice);
  const transferRevenue = decimalToNumber(saleAgg._sum?.transferAmount);

  const totalExpenses = expenses + directCosts;
  const totalRevenue = saleRevenue + transferRevenue;
  const totalCosts = purchaseCost + totalExpenses + commissions;
  const netProfit = totalRevenue - totalCosts;

  await db.vehicle.update({
    where: { id: vehicleId },
    data: {
      totalExpenses: new Prisma.Decimal(totalExpenses || 0),
      totalCosts: new Prisma.Decimal(totalCosts || 0),
      totalRevenue: new Prisma.Decimal(totalRevenue || 0),
      netProfit: new Prisma.Decimal(netProfit || 0),
    },
  });
};

