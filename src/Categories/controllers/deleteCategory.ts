import { PrismaClient } from "../../generated/prisma";

const deleteCategory = async(id2Delete: string)=>{
    try {
        if(!id2Delete) return {status: "error", message: "Id Required to delete Category."};

        const prisma = new PrismaClient();

        const verifyExistence = await prisma.category.findUnique({where: {
            id: id2Delete
        }})

        if(!verifyExistence)return {status: "error", message: "Category doesn't exists"};
        
        const deletedCategory = await prisma.category.delete({where: {id: id2Delete}});

        const isDeleted = await prisma.category.findUnique({where: {
            id: id2Delete
        }})

        return isDeleted == null ? {status: "success", message: "Category Successfully Deleted!", deletedCategory }: {status: "error", message: "Something went wrong. Try again later."};
    } catch (error: any | Error) {
        throw new Error(error?.message)
    }
};

export default deleteCategory;