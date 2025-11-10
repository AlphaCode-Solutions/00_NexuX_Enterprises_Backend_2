import { Router } from "express";
import loginHandler from "../handlers/authentication-handlers/login-handler"

const authRoutes = Router();
authRoutes.post("/login", loginHandler);

export default authRoutes;