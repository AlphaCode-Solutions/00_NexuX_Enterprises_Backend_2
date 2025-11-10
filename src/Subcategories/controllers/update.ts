import { PrismaClient } from "../../generated/prisma";
import { newSubCategory } from "../../utils/subcategoryStuff";

const updateSubcategory = async (id2Update: string, info: newSubCategory) => {
  try {
    if (!id2Update)
      return { status: "error", message: "Id required to update." };

    const prisma = new PrismaClient();

    const doesExist = await prisma.subcategory.findUnique({
      where: { id: id2Update },
    });

    if (!doesExist)
      return { status: "error", message: "Subcategory doesn't exists." };

    const subcategoryUpdated = await prisma.subcategory.update({
      where: { id: id2Update },
      data: info,
    });

    return subcategoryUpdated
      ? {
          status: "success",
          message: "Subcategory Successfully Updated!",
          updatedSubcategory: subcategoryUpdated,
        }
      : { status: "error", message: "Something went wrong, try again later." };
  } catch (error: any | Error) {
    throw new Error(error);
  }
};

export default updateSubcategory;