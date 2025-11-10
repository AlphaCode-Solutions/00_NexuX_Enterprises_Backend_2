import rateLimit from "express-rate-limit";

// Rate limit básico para proteger tu endpoint y tu cuota de Groq
const limiter = rateLimit({
  windowMs: 60_000, // 1 minuto
  max: 30, // 30 req/min por IP (ajusta según tu caso)
  standardHeaders: true,
  legacyHeaders: false,
});

export default limiter;
