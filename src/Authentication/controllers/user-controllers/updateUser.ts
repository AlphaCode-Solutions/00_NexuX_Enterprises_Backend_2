import { PrismaClient } from "../../../generated/prisma";
import { userDataUpdate } from "../../../utils/userStuff";
const updateUser = async (id2Update: string, info2Update: userDataUpdate) => {
  try {
    if (!id2Update) return { status: "error", message: "Id Required..." };

    const prisma = new PrismaClient();
    const userDoesExists = await prisma.user.findUnique({
      where: { id: id2Update },
    });
    if (!userDoesExists)
      return { status: "error", message: "User doesn't exists..." };
    else if (userDoesExists.deletedAt)
      return {
        status: "error",
        message: "User is blocked, you must not update this kind of data...",
      };

    const response = await prisma.user.update({
      where: { id: id2Update },
      omit: { password: true },
      data: info2Update,
    });

    return response
      ? {
          status: "success",
          message: "User Successfully Updated!",
          updateData: response,
        }
      : {
          status: "error",
          message: "Something went wrong, try again later...",
        };
  } catch (error: any | Error) {
    throw new Error(error?.message);
  }
};

export default updateUser;
