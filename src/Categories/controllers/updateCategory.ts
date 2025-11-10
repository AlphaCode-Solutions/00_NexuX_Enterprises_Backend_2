import { PrismaClient } from "../../generated/prisma";
import { newCategory } from "../../utils/categoryStuff";
const updateCategory = async (id2Update: string, updateInfo: newCategory) => {
  try {
    if (!id2Update)
      return { status: "error", message: "Id required to update Category." };
    else if (!updateInfo)
      return {
        status: "error",
        message: "Information required to update Category.",
      };
    const prisma = new PrismaClient();

    const verifyExistence = await prisma.category.findUnique({
      where: { id: id2Update },
    });

    if (!verifyExistence)
      return { status: "error", message: "That Category doesn't exist" };

    const update = await prisma.category.update({
      where: { id: id2Update },
      data: updateInfo,
    });

    return update
      ? {
          status: "success",
          message: "Category Successfully Updated!",
          updatedCategory: update,
        }
      : { status: "error", message: "Something went wrong. Try again later." };
  } catch (error: any | Error) {
    throw new Error(error?.message);
  }
};

export default updateCategory;
