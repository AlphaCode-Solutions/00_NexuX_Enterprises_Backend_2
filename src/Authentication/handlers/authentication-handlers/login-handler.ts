import { Request, Response } from "express";
import login from "../../../Authentication/controllers/authentication-controllers/login-controller";
const loginHandler = async(req: Request, res: Response)=>{
    try {
        if(!req.body) return res.status(400).json({status: "error", message: "We need the information."})

        const answer = await login(req.body);

        return answer.status == "success"? res.status(200).json(answer): res.status(400).json(answer);

    } catch (error: any) {
        return res.status(500).json(error?.message)
    }
};

export default loginHandler;