import { PrismaClient } from "../../generated/prisma";
import {
  PaginationResult,
  SubCategoryQueryVars,
} from "../../utils/subcategoryStuff";

const showSubcategories = async (
  queryVars?: SubCategoryQueryVars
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
          case "categoryId":
            whereCondition[key] = { contains: value, mode: "insensitive" };
            break;
          default:
            whereCondition[key] = { contains: value, mode: "insensitive" };
        }
      });
    }

    const total = await prisma.subcategory.count({
      where: whereCondition,
    });

    const subcategories = await prisma.subcategory.findMany({
      where: whereCondition,
      skip,
      take: limit,
    });

    return subcategories
      ? {
          status: "success",
          message: "Here's the List of SubCategories",
          data: subcategories,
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
        : "Unknown error getting subcategories"
    );
  }
};

export default showSubcategories;
