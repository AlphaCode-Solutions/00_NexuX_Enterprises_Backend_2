import { PrismaClient } from "../../../generated/prisma";
import { newEntityData } from "../../../utils/entityStuff";
const newEntity = async(information: newEntityData)=>{
try {
    const {name, type, country, phoneNum, email, address}= information;

    if(!name) return {status: "error", message:"Name required."};
    if(!type) return {status: "error", message:"Type required."};
    if(!country) return {status: "error", message:"Country required."};
    if(!phoneNum) return {status: "error", message:"Phonenum required."};
    if(!email) return {status: "error", message:"Email required."};
    if(!address) return {status: "error", message:"Address required."};

    const prisma = new PrismaClient();

    const verify = await prisma.entity.findFirst({where: {email}});

    if(verify != null) return {status: "error", message: "Entity already exists with that email."}
    else if (verify?.deletedAt != null) return {status: "error", message: "That Entity exists already, and it is blocked."}

    const theNewEntity = await prisma.entity.create({data: information});

    return theNewEntity ? {status:"success", message:"Entity Successfully Created!", entity: theNewEntity}: {status: "error", message: "Something went wrong..."};
} catch (error: any | Error) {
    throw new Error(error?.message);
}
}

export default newEntity;