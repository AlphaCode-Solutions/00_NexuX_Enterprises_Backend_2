import { Request, Response } from "express";
import deleteUser from "../../controllers/user-controllers/deleteUser";

const deleteHandler = async(req: Request, res: Response)=>{
    try {
        const {id} = req.body;

        const answer = await deleteUser(id);

        return answer.status== "success"? res.status(200).json(answer):res.status(400).json(answer);
    } catch (error: any| Error) {
        return res.status(500).json(error?.message)
    }
};

export default deleteHandler;