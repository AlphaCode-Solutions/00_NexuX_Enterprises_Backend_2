import { Request, Response } from "express";
import newEntity from "../../controllers/Entities/newEntity";

const newEntityHandler = async (req: Request, res: Response) => {
  try {
    const answer = await newEntity(req.body);

    return answer.status == "success"
      ? res.status(201).json(answer)
      : res.status(400).json(answer);
  } catch (error: any | Error) {
    return res.status(500).json(error?.message);
  }
};
export default newEntityHandler;
