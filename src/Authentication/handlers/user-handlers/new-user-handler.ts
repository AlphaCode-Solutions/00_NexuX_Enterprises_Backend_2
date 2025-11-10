import { Request, Response } from "express";
import newUser from "../../../Authentication/controllers/user-controllers/new-user-controller";

const createHandler = async(req:Request, res: Response)=>{
    try {
        if(!req.body) return res.status(400).json("We need the body information to create an User.");
        const {name, email, userPassword, entityId} = req.body;

        if(!name || typeof name !== "string") res.status(400).json("We need the name or social reason to create an User.");
        if(!email || typeof email !== "string") res.status(400).json("We need the email to create an User.");
        if(!userPassword || typeof userPassword !== "string") res.status(400).json("We need the password to create an User.");
        //if(!entityId || typeof entityId !== "string") res.status(400).json("We need the entityId to associate with the new User.");

        const answer = await newUser(req.body);

        return answer.status =="success" ? res.status(201).json(answer):res.status(400).json(answer);
    } catch (error: any | Error) {
        console.error(error)
        return res.status(500).json(error?.message)
    }
}

export default createHandler;