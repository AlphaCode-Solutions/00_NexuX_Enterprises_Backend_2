import {Request, Response} from "express";

import showCategories from "../controllers/showCategories";

const showHandler = async(req: Request, res: Response)=>{
    try {
        
        const answer = req.body != undefined ?await showCategories(req.body):await showCategories();

        return answer.status== "success"? res.status(200).json(answer): res.status(400).json(answer);

    } catch (error: any | Error) {
        return res.status(500).json(error?.message);
    }
};

export default showHandler;