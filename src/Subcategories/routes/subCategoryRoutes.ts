import { Router } from "express";

import createHandler from "../handlers/createHandler";
import deleteHandler from "../handlers/deleteHandler";
import showHandler from "../handlers/showHandler";
import updateHandler from "../handlers/updateHandler";
const subCategoryRoutes = Router();

subCategoryRoutes.post("/new_subcategory", createHandler);
subCategoryRoutes.delete("/delete_subcategory", deleteHandler);
subCategoryRoutes.post("/show_subcategories", showHandler);
subCategoryRoutes.patch("/update_subcategory", updateHandler);

export default subCategoryRoutes;