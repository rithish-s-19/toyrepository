const DEFAULT_LOCAL_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:3000",
  "http://localhost:4173"
];

function normalizeOrigin(origin) {
  return typeof origin === "string" ? origin.trim().replace(/\/+$/, "") : "";
}

export function getAllowedOrigins() {
  const configured = [];

  if (process.env.FRONTEND_URL) {
    configured.push(normalizeOrigin(process.env.FRONTEND_URL));
  }

  if (process.env.CORS_ORIGINS) {
    process.env.CORS_ORIGINS.split(",")
      .map(normalizeOrigin)
      .filter(Boolean)
      .forEach((origin) => configured.push(origin));
  }

  const base = process.env.NODE_ENV === "production"
    ? configured
    : [...DEFAULT_LOCAL_ORIGINS, ...configured];

  return Array.from(new Set(base.filter(Boolean)));
}

export function isOriginAllowed(origin) {
  if (!origin) return true;
  const normalized = normalizeOrigin(origin);
  const allowedOrigins = getAllowedOrigins();

  if (allowedOrigins.includes(normalized)) {
    return true;
  }

  if (
    /^https:\/\/toyrepository(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(normalized)
  ) {
    return true;
  }

  if (
    process.env.ALLOW_VERCEL_PREVIEWS === "true" &&
    /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)
  ) {
    return true;
  }

  return false;
}

export const corsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    const error = new Error(
      `[CORS Security] Origin '${origin}' is not permitted by domain policy.`
    );
    error.statusCode = 403;
    return callback(error);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept"],
  credentials: true
};
