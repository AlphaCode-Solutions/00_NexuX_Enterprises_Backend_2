import { PrismaClient } from "../../generated/prisma";

const deleteSubcategory = async (id2Delete: string) => {
  try {
    if (!id2Delete)
      return { status: "error", message: "Id required to Delete." };

    const prisma = new PrismaClient();
    const verify = await prisma.subcategory.findUnique({
      where: { id: id2Delete },
    });

    if (!verify)
      return { status: "error", message: "Subcategory doesn't exist." };

    const deletedRecord = await prisma.subcategory.delete({
      where: { id: id2Delete },
    });

    const isDeleted = await prisma.subcategory.findUnique({
      where: { id: id2Delete },
    });

    return isDeleted == null
      ? {
          status: "success",
          message: "Successsfully Deleted!",
          deletedSubcategory: deletedRecord,
        }
      : { status: "error", message: "Something went wrong. Try again later." };
  } catch (error: Error | any) {
    throw new Error(error);
  }
};

export default deleteSubcategory;
