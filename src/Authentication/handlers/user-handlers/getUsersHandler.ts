import { Response, Request } from "express";
import showUsers from "../../controllers/user-controllers/showUsers"

const getUsersHandler = async (req: Request, res: Response) => {
  try {
    let answer;
    req.body
      ? (answer = await showUsers(req.body))
      : (answer = await showUsers());

    return answer.status == "success"
      ? res.status(200).json(answer)
      : res.status(400).json(answer);
  } catch (error: any | Error) {
    return res.status(200).json(error.message);
  }
};
export default getUsersHandler;
