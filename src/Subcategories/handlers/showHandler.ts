import {Request, Response} from "express";
import showSubcategories from "../controllers/show";

const showHandler= async(req:Request, res: Response)=>{
    try {

        const answer= req.body!= undefined? await showSubcategories(req.body): await showSubcategories();

        return answer.status== "success"? res.status(200).json(answer): res.status(400).json(answer);
    } catch (error: Error | any) {
        return res.status(500).json(error)
    }
};

export default showHandler;