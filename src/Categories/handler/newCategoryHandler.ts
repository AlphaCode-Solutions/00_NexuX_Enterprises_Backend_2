import {Request, Response} from "express";
import newCategory from "../controllers/newCategory";
const newCategoryHandler = async(req: Request, res:Response)=>{
    try {
        if(!req.body) return res.status(400).json("Information required.");

        const answer = await newCategory(req.body);

        return answer.status== "success"? res.status(201).json(answer): res.status(400).json(answer)
    } catch (error: any | Error) {
        return res.status(500).json(error?.message);
    }
}

export default newCategoryHandler;