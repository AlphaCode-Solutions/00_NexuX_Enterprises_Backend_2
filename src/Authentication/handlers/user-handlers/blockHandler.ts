import { Request, Response } from "express";
import blockUser from "../../controllers/user-controllers/blockUser";

const blockHandler = async (req: Request, res: Response) => {
  try {
    const { id } = req.body;
    if (!id) return res.status(400).json("Id required to block user");

    const answer = await blockUser(id);

    return answer.status == "success"
      ? res.status(200).json(answer)
      : res.status(400).json(answer);
  } catch (error: any | Error) {
    return res.status(500).json(error?.message);
  }
};

export default blockHandler;
