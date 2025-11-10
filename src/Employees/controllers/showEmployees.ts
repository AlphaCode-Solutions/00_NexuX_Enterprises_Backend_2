import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export const getAllEmployees = async (entityId: string, filters?: any) => {
  try {
    const where: any = {
      entityId,
      deletedAt: null,
    };

    if (filters?.branch && filters.branch !== 'all') {
      where.branch = filters.branch;
    }

    if (filters?.role) {
      where.role = filters.role;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const employees = await prisma.user.findMany({
      where,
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
        createdAt: true,
        // Performance del empleado
        sales: {
          where: {
            deletedAt: null,
          },
          select: {
            id: true,
            salePrice: true,
            saleDate: true,
          },
        },
        commissionsSeller: {
          select: {
            id: true,
            commissionAmount: true,
            paymentStatus: true,
          },
        },
      },
      orderBy: {
        name_or_social_reason: 'asc',
      },
    });

    // Calcular performance de cada empleado
    const employeesWithPerformance = employees.map(emp => {
      const totalSales = emp.sales.length;
      const totalRevenue = emp.sales.reduce((sum, sale) => {
        return sum + parseFloat(sale.salePrice.toString());
      }, 0);
      
      const totalCommissions = emp.commissionsSeller.reduce((sum, comm) => {
        return sum + parseFloat(comm.commissionAmount.toString());
      }, 0);

      const pendingCommissions = emp.commissionsSeller
        .filter(c => c.paymentStatus === 'PENDING')
        .reduce((sum, comm) => sum + parseFloat(comm.commissionAmount.toString()), 0);

      return {
        ...emp,
        salary: emp.salary ? parseFloat(emp.salary.toString()) : null,
        commissionRate: emp.commissionRate ? parseFloat(emp.commissionRate.toString()) : null,
        commissionAmount: emp.commissionAmount ? parseFloat(emp.commissionAmount.toString()) : null,
        performance: {
          totalSales,
          totalRevenue,
          totalCommissions,
          pendingCommissions,
          averageSale: totalSales > 0 ? totalRevenue / totalSales : 0,
        },
      };
    });

    return employeesWithPerformance;
  } catch (error: any) {
    throw new Error(`Error fetching employees: ${error.message}`);
  }
};

export const getEmployeeById = async (userId: string) => {
  try {
    const employee = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        entity: true,
        sales: {
          where: {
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
          },
          orderBy: {
            saleDate: 'desc',
          },
        },
        commissionsSeller: {
          include: {
            sale: {
              select: {
                clientName: true,
                salePrice: true,
                saleDate: true,
              },
            },
          },
        },
      },
    });

    if (!employee) {
      throw new Error("Empleado no encontrado");
    }

    const { password, ...employeeWithoutPassword } = employee;

    return {
      ...employeeWithoutPassword,
      salary: employee.salary ? parseFloat(employee.salary.toString()) : null,
      commissionRate: employee.commissionRate ? parseFloat(employee.commissionRate.toString()) : null,
      commissionAmount: employee.commissionAmount ? parseFloat(employee.commissionAmount.toString()) : null,
    };
  } catch (error: any) {
    throw new Error(`Error fetching employee: ${error.message}`);
  }
};



