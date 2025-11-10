import {Router} from "express";
import newEntityHandler from "../handlers/EntitiesHandler/newEntityHandler";


const entityRoutes = Router();

entityRoutes.post("/new_entity", newEntityHandler);

export default entityRoutes;