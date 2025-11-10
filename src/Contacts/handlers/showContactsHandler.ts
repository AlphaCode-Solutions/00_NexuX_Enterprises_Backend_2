import { Request, Response } from "express";
import { getAllContacts, getContactById } from "../controllers/showContacts";

export const getAllContactsHandler = async (req: Request, res: Response) => {
  try {
    const { entityId } = req.params;
    const { label, contactType, branch, search } = req.query;

    if (!entityId) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID es requerido",
      });
    }

    const filters: any = {};
    if (label) filters.label = label;
    if (contactType) filters.contactType = contactType;
    if (branch) filters.branch = branch as string;
    if (search) filters.search = search;

    const contacts = await getAllContacts(entityId, filters);

    return res.status(200).json({
      status: "success",
      message: "Contactos obtenidos exitosamente",
      result: contacts,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener los contactos",
    });
  }
};

export const getContactByIdHandler = async (req: Request, res: Response) => {
  try {
    const { contactId } = req.params;

    if (!contactId) {
      return res.status(400).json({
        status: "error",
        message: "Contact ID es requerido",
      });
    }

    const contact = await getContactById(contactId);

    return res.status(200).json({
      status: "success",
      message: "Contacto obtenido exitosamente",
      result: contact,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al obtener el contacto",
    });
  }
};

