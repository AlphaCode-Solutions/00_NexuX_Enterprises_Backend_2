import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

// Función para normalizar nombres de sucursal
const normalizeBranchName = (branch: string | null | undefined): string => {
  if (!branch) return 'Sin asignar';
  const branchUpper = branch.toUpperCase().trim();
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

export const getAllContacts = async (entityId: string, filters?: any) => {
  try {
    const where: any = {
      entityId,
      deletedAt: null,
    };

    if (filters?.label) {
      where.label = filters.label;
    }

    if (filters?.contactType) {
      where.contactType = filters.contactType;
    }

    if (filters?.branch) {
      const normalizedBranch = normalizeBranchName(filters.branch);
      where.branch = normalizedBranch;
    }

    if (filters?.search) {
      // SQLite no soporta mode: 'insensitive', usar búsqueda simple
      const searchLower = filters.search.toLowerCase();
      where.OR = [
        { name: { contains: filters.search } },
        { phone: { contains: filters.search } },
        { email: { contains: filters.search } },
      ];
    }

    const contacts = await prisma.contact.findMany({
      where,
      include: {
        createdBy: {
          select: {
            name_or_social_reason: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return contacts;
  } catch (error: any) {
    throw new Error(`Error fetching contacts: ${error.message}`);
  }
};

export const getContactById = async (contactId: string) => {
  try {
    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: {
        createdBy: {
          select: {
            name_or_social_reason: true,
          },
        },
      },
    });

    if (!contact) {
      throw new Error("Contacto no encontrado");
    }

    return contact;
  } catch (error: any) {
    throw new Error(`Error fetching contact: ${error.message}`);
  }
};

