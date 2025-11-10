import { PrismaClient } from "../../../generated/prisma";
import newDeletedRecord from "../../../utils/newDeletedRecord";

const blockUser = async (id2Block: string) => {
  try {
    if (!id2Block)
      return { status: "error", message: "We need the id to continue..." };

    const prisma = new PrismaClient();

    //const userDoesExist = await prisma.user.findUnique({where: {id: id2Block}});

    //if(!userDoesExist) return { status: "error", message: "That id doesn't match with any User in the DB..." };
    //else if(userDoesExist?.deletedAt) return { status: "error", message: "Why do you want to block an User that's already blocked?" };

    const response = await newDeletedRecord(id2Block, "user", "soft");
    console.log(response);
    return (response?.message || response == undefined)
      ? {
          status: "error",
          message:
            response?.message || "The answer was undefined, try again later.",
        }
      : {
          status: "success",
          message: "User successfully Blocked!",
          data: response,
        };
  } catch (error: any | Error) {
    throw new Error(error?.message);
  }
};

export default blockUser;
