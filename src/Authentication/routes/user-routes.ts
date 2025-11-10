import { Router } from "express";

import createHandler from "../handlers/user-handlers/new-user-handler"
import getUsersHandler from "../handlers/user-handlers/getUsersHandler";
import deleteHandler from "../handlers/user-handlers/deleteHandler";
import blockHandler from "../handlers/user-handlers/blockHandler";
import restoreHandler from "../handlers/user-handlers/restoreHandler";
import updateHandler from "../handlers/user-handlers/updateHandler";
const userRoutes = Router();


userRoutes.post("/new_user", createHandler);
userRoutes.post("/show_users", getUsersHandler);
userRoutes.delete("/delete_user", deleteHandler);
userRoutes.delete("/block_user", blockHandler);
userRoutes.put("/restore_user", restoreHandler);
userRoutes.patch("/update_user", updateHandler);

export default userRoutes;