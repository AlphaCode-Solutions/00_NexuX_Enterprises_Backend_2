// newUser Conreoller
import { PrismaClient } from "../../../generated/prisma";
import { newUserData } from "../../../utils/userStuff";
import bcrypt from "bcrypt";
const newUser = async (user2Create: newUserData) => {
  try {
    if (!user2Create)
      return {
        status: "error",
        message: "We need the information to create the user.",
      };

    const prisma = new PrismaClient();

    //Step 1: Verify
    const userExists = await prisma.user.findUnique({
      where: { email: user2Create.email },
    });

    if (userExists)
      return {
        status: "error",
        message:
          "There's an User with the same email as yours in the DB. We cannot continue creating this User. Have a nice day!",
      };
console.log(user2Create)
    //Step 2: Hash
    const hashedPassword= await bcrypt.hash(
      user2Create.userPassword,
      10,
    );
    console.log(hashedPassword);
    const { userPassword: __, name, ...restOfUser } = user2Create;
    //Step 3: Create the user if everything is ok.
    const theNewUser = await prisma.user.create({
      data: {
        password: hashedPassword,
        name_or_social_reason: name,
        ...restOfUser,
      },
    });

    const { password: _, ...userWithoutPass } = theNewUser;

    return theNewUser
      ? {
          status: "success",
          message: "User Successfully Created!",
          data: userWithoutPass,
        }
      : { status: "error", message: "Something went wrong, try again later." };
  } catch (error: any | Error) {
    console.error(error)
    throw new Error(error?.message);
  }
};

export default newUser;
