import { Request, Response } from "express";
import restoreUser from "../../controllers/user-controllers/restoreUser";

const restoreHandler = async(req: Request, res: Response)=>{
    try {
        const {id} = req.body;

        const answer = await restoreUser(id);

        return answer.status == "success"? res.status(200).json(answer): res.status(400).json(answer);
    } catch (error: any | Error) {
        return res.status(200).json(error)
    }
};

export default restoreHandler;