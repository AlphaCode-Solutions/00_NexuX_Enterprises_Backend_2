import {PrismaClient} from "../../generated/prisma";
import { newCategory } from "../../utils/categoryStuff";

const newCategory=async(info: newCategory)=>{
try {
    const {name} = info;

    if(!name) return {status: "error", message:"Name Required..."};

    const prisma = new PrismaClient();

    const verifyCategory = await prisma.category.findFirst({where: {name}});

    if(verifyCategory != null) return {status: "error", message:"There is a Category with the same name..."};

    const theCategory= await prisma.category.create({data: info});

    return theCategory ? {status: "success", message: "Category Successfully Created!", newCategory: theCategory}: {status: "error", message:"Something went wrong. Try again later."};
} catch (error: any | Error) {
    throw new Error(error?.message)
}
}

export default newCategory;