import { PrismaClient } from "../../../generated/prisma";
import newDeletedRecord from "../../../utils/newDeletedRecord";
const deleteUser = async (id2Delete: string) => {
  try {
    if (!id2Delete)
      return { status: "error", message: "We need the id to delete this User" };
    const prisma = new PrismaClient();
    const doesExist = await prisma.user.findUnique({
      where: { id: id2Delete },
    });

    if (!doesExist)
      return {
        status: "error",
        message: "That id doesn't match with any User in the DB.",
      };

    const response = await newDeletedRecord(id2Delete, "user", "normal");
    return response
      ? {
          status: "success",
          message: "User Successfully deleted",
          userInfo: response,
        }
      : {
          status: "error",
          message: "Something went wrong deleting the user, try again later.",
        };
  } catch (error: any | Error) {
    throw new Error(error?.message)
  }
};


export default deleteUser