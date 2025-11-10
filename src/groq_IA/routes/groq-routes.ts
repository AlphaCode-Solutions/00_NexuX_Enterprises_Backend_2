import { Router } from "express";
import { askFinanceHandler } from "../handler/groq-handler";
import limiter from "../utils/limiter";

const groqRouter = Router();

groqRouter.post("/ask", limiter, askFinanceHandler);

export default groqRouter;
