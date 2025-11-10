import { PrismaClient, Prisma } from "../../generated/prisma";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

interface CreateEmployeeInput {
  name: string;
  email: string;
  password: string;
  role?: string;
  branch?: string;
  phone?: string;
  hireDate?: string | Date;
  salary?: number | null;
  commissionRate?: number | null;
  commissionAmount?: number | null;
  entityId: string;
}

export const createEmployeeController = async (data: CreateEmployeeInput) => {
  const {
    name,
    email,
    password,
    role = "seller",
    branch,
    phone,
    hireDate,
    salary,
    commissionRate,
    commissionAmount,
    entityId,
  } = data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error("Ya existe un usuario con ese email");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const employee = await prisma.user.create({
    data: {
      name_or_social_reason: name,
      email,
      password: hashedPassword,
      role,
      branch,
      phone,
      hireDate: hireDate ? new Date(hireDate) : undefined,
      salary: salary !== undefined && salary !== null ? new Prisma.Decimal(salary) : undefined,
      commissionRate: commissionRate !== undefined && commissionRate !== null ? new Prisma.Decimal(commissionRate) : undefined,
      commissionAmount: commissionAmount !== undefined && commissionAmount !== null ? new Prisma.Decimal(commissionAmount) : undefined,
      entityId,
    },
    select: {
      id: true,
      name_or_social_reason: true,
      email: true,
      role: true,
      branch: true,
      phone: true,
      hireDate: true,
      salary: true,
      commissionRate: true,
      commissionAmount: true,
      status: true,
      entityId: true,
      createdAt: true,
    },
  });

  return {
    ...employee,
    salary: employee.salary ? parseFloat(employee.salary.toString()) : null,
    commissionRate: employee.commissionRate ? parseFloat(employee.commissionRate.toString()) : null,
    commissionAmount: employee.commissionAmount ? parseFloat(employee.commissionAmount.toString()) : null,
  };
};

