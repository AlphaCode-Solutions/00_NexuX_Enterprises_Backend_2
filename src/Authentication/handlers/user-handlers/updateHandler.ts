import { Request, Response } from "express";
import updateUser from "../../controllers/user-controllers/updateUser";

const updateHandler = async (req: Request, res: Response) => {
  try {
    const { id, ...info2Update } = req.body;

    const answer = await updateUser(id, info2Update);
    return answer.status == "success"
      ? res.status(200).json(answer)
      : res.status(400).json(answer);
  } catch (error: any | Error) {
    return res.status(500).json(error?.message);
  }
};

export default updateHandler;
