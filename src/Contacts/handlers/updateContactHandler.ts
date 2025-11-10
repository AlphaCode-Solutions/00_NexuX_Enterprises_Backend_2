import { Request, Response } from "express";
import { updateContactController } from "../controllers/updateContact";

export const updateContactHandler = async (req: Request, res: Response) => {
  try {
    const { contactId } = req.params;
    const updateData = req.body;

    if (!contactId) {
      return res.status(400).json({
        status: "error",
        message: "Contact ID es requerido",
      });
    }

    const contact = await updateContactController(contactId, updateData);

    return res.status(200).json({
      status: "success",
      message: "Contacto actualizado exitosamente",
      result: contact,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al actualizar el contacto",
    });
  }
};

