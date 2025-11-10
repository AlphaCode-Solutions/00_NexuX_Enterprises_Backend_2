import {Request, Response} from "express";
import updateCategory from "../controllers/updateCategory";

const updateHandler = async(req: Request, res: Response)=>{
    try {
        const {id, ...info2Update}= req.body;

        const answer = await updateCategory(id, info2Update);

        return answer.status== "success"? res.status(200).json(answer): res.status(400).json(answer);
    } catch (error) {
        return res.status(500).json(error);
    }
};

export default updateHandler;