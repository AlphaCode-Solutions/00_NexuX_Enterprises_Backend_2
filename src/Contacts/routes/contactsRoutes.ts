import { Router } from "express";
import { getAllContactsHandler, getContactByIdHandler } from "../handlers/showContactsHandler";
import { createContactHandler } from "../handlers/createContactHandler";
import { updateContactHandler } from "../handlers/updateContactHandler";
import { deleteContactHandler } from "../handlers/deleteContactHandler";

const router = Router();

router.get("/entity/:entityId", getAllContactsHandler);
router.get("/:contactId", getContactByIdHandler);
router.post("/", createContactHandler);
router.put("/:contactId", updateContactHandler);
router.delete("/:contactId", deleteContactHandler);

export default router;

