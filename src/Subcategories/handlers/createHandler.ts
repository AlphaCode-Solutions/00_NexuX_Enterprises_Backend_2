import { Request, Response } from "express";
import newSubcategory from "../controllers/newSubcategory";

const createHandler = async(req: Request, res: Response)=>{
    try {
        if(!req.body) return res.status(400).json("Information is missing.");

        const answer = await newSubcategory(req.body);

        return answer.status== "success"? res.status(201).json(answer): res.status(400).json(answer);
    } catch (error: any| Error) {
        throw new Error(error)
    }
};

export default createHandler;