import { PrismaClient } from "../../../generated/prisma";

const restoreUser = async (id2Restore: string) => {
  try {
    if (!id2Restore)
      return {
        status: "error",
        message: "We need the id to restore the User...",
      };

    const prisma = new PrismaClient();
    const userExist = await prisma.user.findUnique({
      where: { id: id2Restore },
    });

    if (!userExist)
      return {
        status: "error",
        message: "User with that id doesn't exists...",
      };
    else if (userExist.deletedAt == null)
      return {
        status: "error",
        message: "Why do you want to restore a Non-Blocked User?",
      };

    const response = await prisma.user.update({
      where: { id: id2Restore },
      omit: { password: true },
      data: { deletedAt: null },
    });

    return response
      ? {
          status: "success",
          message: "User Successfully Restored!",
          restoredUser: response,
        }
      : {
          status: "error",
          message: "Something went wrong, try again later...",
        };
  } catch (error: any | Error) {
    throw new Error(error?.message);
  }
};

export default restoreUser;
