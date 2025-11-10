import { Request, Response } from "express";
import { deleteContactController } from "../controllers/deleteContact";

export const deleteContactHandler = async (req: Request, res: Response) => {
  try {
    const { contactId } = req.params;

    if (!contactId) {
      return res.status(400).json({
        status: "error",
        message: "Contact ID es requerido",
      });
    }

    await deleteContactController(contactId);

    return res.status(200).json({
      status: "success",
      message: "Contacto eliminado exitosamente",
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al eliminar el contacto",
    });
  }
};

