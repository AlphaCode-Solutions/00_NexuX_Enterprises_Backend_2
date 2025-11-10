import { Request, Response } from "express";
import { createContactController } from "../controllers/createContact";

export const createContactHandler = async (req: Request, res: Response) => {
  try {
    const { entityId, userId, ...contactData } = req.body;

    if (!entityId || !userId) {
      return res.status(400).json({
        status: "error",
        message: "Entity ID y User ID son requeridos",
      });
    }

    const contact = await createContactController({
      ...contactData,
      entityId,
      userId,
    });

    return res.status(201).json({
      status: "success",
      message: "Contacto creado exitosamente",
      result: contact,
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Error al crear el contacto",
    });
  }
};

