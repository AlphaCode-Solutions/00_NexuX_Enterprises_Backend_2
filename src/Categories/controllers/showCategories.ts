import { PrismaClient } from "../../generated/prisma";
import { CategoryQueryVars, PaginationResult } from "../../utils/categoryStuff";
const showCategories = async (
  queryVars?: CategoryQueryVars
): Promise<PaginationResult> => {
  try {
    const prisma = new PrismaClient();

    const whereCondition: Record<string, any> = {};

    const page =
      typeof queryVars?.page === "string"
        ? parseInt(queryVars.page)
        : queryVars?.page || 1;
    const limit =
      typeof queryVars?.limit === "string"
        ? parseInt(queryVars.limit)
        : queryVars?.limit || 10;
    const skip = (page - 1) * limit;

    const { page: _, limit: __, ...filterVars } = queryVars || {};

    if (Object.keys(filterVars).length > 0) {
      Object.entries(filterVars).forEach(([key, value]) => {
        if (!value) return;
        switch (key) {
          case "name":
            whereCondition[key] = { contains: value, mode: "insensitive" };
            break;
          default:
            whereCondition[key] = { contains: value, mode: "insensitive" };
        }
      });
    }

    const total = await prisma.category.count({
      where: whereCondition,
    });

    const categories = await prisma.category.findMany({
      where: whereCondition,
      skip,
      take: limit,
    });

    return categories
      ? {
          status: "success",
          message: "Here's the List of Categories",
          data: categories,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            hasNext: page < Math.ceil(total / limit),
            hasPrev: page > 1,
          },
        }
      : { status: "error", message: "Something went wrong." };
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? error.message
        : "Unknown error getting categories"
    );
  }
};

export default showCategories;
