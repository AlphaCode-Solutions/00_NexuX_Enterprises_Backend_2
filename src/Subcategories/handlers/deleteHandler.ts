import { Request, Response } from "express";
import deleteSubcategory from "../controllers/delete";

const deleteHandler = async (req: Request, res: Response) => {
  try {
    const { id } = req.body;

    const answer = await deleteSubcategory(id);

    return answer.status == "success"
      ? res.status(200).json(answer)
      : res.status(400).json(answer);
  } catch (error: Error | any) {
    throw new Error(error);
  }
};

export default deleteHandler;