import "dotenv/config";
import Groq from "groq-sdk";
import { z } from "zod";

const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;

const financeSchema = z.object({
  answer: z.string(),
  steps: z.array(z.string()),
  risk_note: z.string(),
});
export type FinanceAnswer = z.infer<typeof financeSchema>;

const MODEL = process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";

const SUPPORTED_SO_MODELS = new Set<string>([
  "openai/gpt-oss-20b",
  "openai/gpt-oss-120b",
  "moonshotai/kimi-k2-instruct",
  "meta-llama/llama-4-maverick-17b-128e-instruct",
  "meta-llama/llama-4-scout-17b-16e-instruct",
]);

export async function askFinanceController(
  question: string,
  opts?: { locale?: string; currency?: string }
): Promise<FinanceAnswer> {
  // Si no hay API key configurada, devolver respuesta mock
  if (!groq) {
    return {
      answer: "Funcionalidad de IA no disponible. Configura GROQ_API_KEY para habilitar.",
      steps: [
        "Configura la variable de entorno GROQ_API_KEY",
        "Reinicia el servidor",
        "Intenta nuevamente"
      ],
      risk_note: "Esta es una respuesta mock. Configura Groq para obtener respuestas reales."
    };
  }

  const { locale = "es-AR", currency = "ARS" } = opts ?? {};
  const useStructuredOutputs = SUPPORTED_SO_MODELS.has(MODEL);

  const messages = [
    {
      role: "system" as const,
      content:
        `Eres un coach de finanzas personales (educativo; NO asesoramiento). ` +
        `Responde en español. Considera locale ${locale} y moneda ${currency}. ` +
        `Sé concreto y accionable.` +
        (useStructuredOutputs
          ? ""
          : " Responde SOLO un objeto JSON válido con las claves exactas: {answer:string, steps:string[], risk_note:string}. Sin texto extra."),
    },
    { role: "user" as const, content: question },
  ];

  const request: any = {
    model: MODEL,
    temperature: 0.3,
    messages,
  };

  if (useStructuredOutputs) {
    request.response_format = {
      type: "json_schema",
      json_schema: {
        name: "FinanceAnswer",
        schema: {
          type: "object",
          properties: {
            answer: { type: "string" },
            steps: { type: "array", items: { type: "string" } },
            risk_note: { type: "string" },
          },
          required: ["answer", "steps", "risk_note"],
          additionalProperties: false,
        },
      },
    };
  } else {
    // JSON Object Mode (válido JSON, no garantiza el schema)
    request.response_format = { type: "json_object" };
  }

  const resp = await groq.chat.completions.create(request);
  const content = resp.choices?.[0]?.message?.content ?? "{}";

  // Validación fuerte con Zod; si no encaja, tira error 400 en tu handler
  const parsed = financeSchema.parse(JSON.parse(content));
  return parsed;
}

