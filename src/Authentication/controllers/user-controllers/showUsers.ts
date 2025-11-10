import { PrismaClient } from "../../../generated/prisma";
import { UserQueryVars, PaginationResult } from "../../../utils/userStuff";
const prisma = new PrismaClient();

const showUsers = async (queryVars?: UserQueryVars): Promise<PaginationResult> => {
  try {
    const whereCondition: Record<string, any> = {
      deletedAt: null,
    };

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
          case "id":
          case "email":
          case "name_or_social_reason":
          case "country":
            whereCondition[key] = { contains: value, mode: "insensitive" };
            break;
          default:
            whereCondition[key] = { contains: value, mode: "insensitive" };
        }
      });
    }

    const total = await prisma.user.count({
      where: whereCondition,
    });

    const users = await prisma.user.findMany({
      omit:{
        password: true
      },
      where: whereCondition,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });


    return users ? {status: "success", message: "Here's the List of Users", data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },} : {status: "error", message: "Something went wrong."}
  } catch (error: unknown) {
    console.error("Error getting users:", error);
    throw new Error(
      error instanceof Error ? error.message : "Unknown error getting users"
    );
  }
};

export default showUsers;