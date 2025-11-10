import { Router } from "express";
import newCategoryHandler from "../handler/newCategoryHandler";
import deleteHandler from "../handler/deleteHandler";
import showHandler from "../handler/showHandler";
import updateHandler from "../handler/updateHandler";
const categoryRoutes = Router();

categoryRoutes.post("/new_category", newCategoryHandler);
categoryRoutes.delete("/delete_category", deleteHandler);
categoryRoutes.post("/show_categories", showHandler);
categoryRoutes.patch("/update_category", updateHandler);

export default categoryRoutes;