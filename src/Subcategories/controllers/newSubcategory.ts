import { PrismaClient } from "../../generated/prisma";
import { newSubCategory } from "../../utils/subcategoryStuff";

const newSubcategory = async (info: newSubCategory) => {
  try {
    const { name, categoryId } = info;

    if (!name) return { status: "error", message: "Name required." };
    else if (!categoryId)
      return {
        status: "error",
        message: "Id of belonging Category is required.",
      };

    const prisma = new PrismaClient();

    const verifySub = await prisma.subcategory.findFirst({ where: { name } });
    const verifyCat = await prisma.subcategory.findUnique({
      where: { id: categoryId },
    });

    if (verifySub)
      return {
        status: "error",
        message: "There is a Subcategory with that name already.",
      };
    else if (!verifyCat)
      return {
        status: "error",
        message: "The category that you're attaching at doesn't exist.",
      };
    const newOne = await prisma.subcategory.create({ data: info });

    return newOne != null
      ? {
          status: "success",
          message: "SubCategory Created!",
          newSubcategory: newOne,
        }
      : { status: "error", message: "Something went wrong. Try again later." };
  } catch (error: any | Error) {
    throw new Error(error);
  }
};

export default newSubcategory;
