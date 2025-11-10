import type { Request, Response } from "express";
import { z } from "zod";
import { askFinanceController } from "../controller/groq-controller";

const BodySchema = z.object({
  question: z.string().min(4, "La consulta es muy corta"),
  locale: z.string().optional(),
  currency: z.string().optional(),
});

export const askFinanceHandler = async (req: Request, res: Response) => {
  try {
    const { question, locale, currency } = BodySchema.parse(req.body);

    const data = await askFinanceController(question, { locale, currency });

    return res.status(200).json({ ok: true, data });
  } catch (error: any) {
    const message = error?.message ?? "Error inesperado";

    if (message.includes("AI_UPSTREAM_ERROR")) {
      // Error del proveedor IA (Groq): 502 Bad Gateway es razonable
      return res.status(502).json({ ok: false, error: message });
    }
    if (error?.issues) {
      // Error de validación Zod
      return res.status(400).json({
        ok: false,
        error: "Body inválido",
        details: error.issues,
      });
    }
    return res.status(400).json({ ok: false, error: message });
  }
};
