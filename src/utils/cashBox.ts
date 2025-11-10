import { Prisma, PrismaClient } from "../generated/prisma";

type PrismaTransaction = PrismaClient | Prisma.TransactionClient;

const prisma = new PrismaClient();

const DEFAULT_CASHBOX_OPENING = new Prisma.Decimal(500000);

interface EnsureCashBoxParams {
  entityId: string;
  date?: Date;
  tx?: PrismaTransaction;
}

interface RecordCashMovementParams {
  entityId: string;
  userId: string;
  amount: Prisma.Decimal | number | string;
  type: "DEPOSIT" | "WITHDRAW" | "RESET";
  description?: string;
  method?: string;
  fromCashBox?: boolean;
  budgetId?: string | null;
  expenseId?: string | null;
  date?: Date;
  tx?: PrismaTransaction;
}

const normalizeDecimal = (value: Prisma.Decimal | number | string) => {
  if (value instanceof Prisma.Decimal) {
    return value;
  }
  return new Prisma.Decimal(value);
};

export const ensureCashBoxForMonth = async ({
  entityId,
  date = new Date(),
  tx,
}: EnsureCashBoxParams) => {
  const executor = tx ?? prisma;
  const targetMonth = date.getMonth() + 1;
  const targetYear = date.getFullYear();

  let cashBox = await executor.cashBox.findFirst({
    where: {
      entityId,
      month: targetMonth,
      year: targetYear,
    },
  });

  if (!cashBox) {
    cashBox = await executor.cashBox.create({
      data: {
        entityId,
        month: targetMonth,
        year: targetYear,
        openingBalance: DEFAULT_CASHBOX_OPENING,
        currentBalance: DEFAULT_CASHBOX_OPENING,
      },
    });
  }

  return cashBox;
};

export const recordCashMovement = async ({
  entityId,
  userId,
  amount,
  type,
  description,
  method,
  fromCashBox = false,
  budgetId,
  expenseId,
  date = new Date(),
  tx,
}: RecordCashMovementParams) => {
  const executor = tx ?? prisma;
  const normalizedAmount = normalizeDecimal(amount);

  const cashBox = await ensureCashBoxForMonth({ entityId, date, tx: executor });

  let updatedBalance = new Prisma.Decimal(cashBox.currentBalance);

  if (type === "WITHDRAW") {
    updatedBalance = updatedBalance.minus(normalizedAmount);
  } else if (type === "DEPOSIT") {
    updatedBalance = updatedBalance.plus(normalizedAmount);
  } else if (type === "RESET") {
    updatedBalance = DEFAULT_CASHBOX_OPENING;
  }

  const movement = await executor.cashMovement.create({
    data: {
      type,
      amount: normalizedAmount,
      description,
      method,
      fromCashBox,
      cashBoxId: cashBox.id,
      budgetId: budgetId ?? undefined,
      expenseId: expenseId ?? undefined,
      entityId,
      userId,
    },
  });

  await executor.cashBox.update({
    where: { id: cashBox.id },
    data: {
      currentBalance: updatedBalance,
    },
  });

  return movement;
};

export const resetCashBoxForMonth = async ({
  entityId,
  userId,
  date = new Date(),
  tx,
}: {
  entityId: string;
  userId: string;
  date?: Date;
  tx?: PrismaTransaction;
}) => {
  return recordCashMovement({
    entityId,
    userId,
    amount: DEFAULT_CASHBOX_OPENING,
    type: "RESET",
    description: "Reinicio mensual de caja chica",
    method: "cash",
    fromCashBox: true,
    date,
    tx,
  });
};


