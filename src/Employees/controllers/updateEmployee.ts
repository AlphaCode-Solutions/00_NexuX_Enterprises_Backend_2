import { PrismaClient, Prisma } from "../../generated/prisma";

const prisma = new PrismaClient();

interface EmployeeUpdateInput {
  name_or_social_reason?: string;
  email?: string;
  phone?: string;
  role?: string;
  branch?: string;
  hireDate?: string | Date;
  salary?: number | null;
  commissionRate?: number | null;
  commissionAmount?: number | null;
  status?: string;
}

export const updateEmployeeController = async (
  userId: string,
  updateData: EmployeeUpdateInput
) => {
  try {
    const dataToUpdate: any = { ...updateData };

    // Convertir fecha si es necesario
    if (updateData.hireDate) {
      dataToUpdate.hireDate = new Date(updateData.hireDate);
    }

    if (updateData.salary !== undefined) {
      dataToUpdate.salary = updateData.salary !== null
        ? new Prisma.Decimal(updateData.salary)
        : null;
    }

    if (updateData.commissionRate !== undefined) {
      dataToUpdate.commissionRate = updateData.commissionRate !== null
        ? new Prisma.Decimal(updateData.commissionRate)
        : null;
    }

    if (updateData.commissionAmount !== undefined) {
      dataToUpdate.commissionAmount = updateData.commissionAmount !== null
        ? new Prisma.Decimal(updateData.commissionAmount)
        : null;
    }

    const employee = await prisma.user.update({
      where: {
        id: userId,
      },
      data: dataToUpdate,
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
  } catch (error: any) {
    throw new Error(`Error updating employee: ${error.message}`);
  }
};



