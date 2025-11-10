// loogin controller
import bcrypt from "bcrypt";
import { PrismaClient } from "../../../generated/prisma";
import jwt from "jsonwebtoken";
import { loginData, authResult } from "../../../utils/userStuff";

const login = async (userData: loginData): Promise<authResult> => {
  try {
    const { userPassword, userEmail } = userData;
    if (!userPassword || !userEmail)
      return {
        status: "error",
        message: "We need the email and password to log in.",
      };
    const prisma = new PrismaClient();

    const verifyExistence = await prisma.user.findUnique({
      where: {
        email: userEmail,
      },
      include: {
        entity: true, // Incluir la entidad del usuario
      },
    });

    if (!verifyExistence || typeof verifyExistence == null)
      return {
        status: "error",
        message: "There's no User with this email address registered in DB.",
      };
    else if (verifyExistence.deletedAt != null)
      return { status: "error", message: "That User is blocked." };

    const verifyPass = await bcrypt.compare(userPassword, verifyExistence.password);

    if (!verifyPass) return { status: "error", message: "Invalid Password (:" };

    const theToken = await jwt.sign(
      { id: verifyExistence.id, email: verifyExistence.email },
      process.env.JWT_SECRET || "SuperSecret",
      { expiresIn: "2 days" }
    );

    const { password: _, entity, ...userWithoutPass } = verifyExistence;
    if (theToken && userWithoutPass)
      return {
        status: "success",
        message: "¡Logged In Successfully!",
        result: { user: userWithoutPass, entity, token: theToken },
      };
    else return {status:"error", message:"Something must happened to the token or the user information, try again later!"};

  } catch (error: any | unknown) {
throw new Error(error?.message);
  }
};

export default login;