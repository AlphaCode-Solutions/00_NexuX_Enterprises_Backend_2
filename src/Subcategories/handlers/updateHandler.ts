import { Request, Response } from "express";
import updateSubcategory from "../controllers/update";

const updateHandler = async (req: Request, res: Response) => {
  try {
    const { id, ...information2Update } = req.body;

    const answer = await updateSubcategory(id, information2Update);

    return answer.status == "success"
      ? res.status(200).json(answer)
      : res.status(400).json(answer);
  } catch (error: any | Error) {
    return res.status(500).json(error);
  }
};

export default updateHandler;
