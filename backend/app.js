import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import toyRoutes from "./route/toyRoutes.js";
import userRoutes from "./route/userRoutes.js";
import taskRoutes from "./route/taskRoutes.js";
import aiRoutes from "./route/aiRouter.js";
import workspaceRoutes from "./route/workspaceRoutes.js";
import orderRoutes from "./route/orderRoutes.js";
import errorHandler from "./middleware/errorHandler.js";
import logger from "./utils/logger.js";
import { corsOptions, getAllowedOrigins } from "./config/cors.js";

const app = express();

// Trust Render / reverse-proxy headers (X-Forwarded-Proto, X-Forwarded-For)
app.set("trust proxy", 1);

// Security headers including HSTS for enforced HTTPS
app.use(
  helmet({
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  })
);

// Enforce HTTPS in production behind Render's TLS proxy
if (process.env.NODE_ENV === "production") {
  app.use((req, res, next) => {
    const forwardedProto = req.headers["x-forwarded-proto"];
    const isHttps = req.secure || forwardedProto === "https";

    if (!isHttps) {
      if (req.method === "GET" || req.method === "HEAD") {
        return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
      }
      return res.status(403).json({
        success: false,
        message: "HTTPS is required for all API requests in production."
      });
    }
    next();
  });
}

app.use((req, res, next) => {
  const startedAt = process.hrtime.bigint();
  res.on("finish", () => {
    const user = req.user;
    logger.info("http.request", {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Number(process.hrtime.bigint() - startedAt) / 1e6,
      ...(user && {
        actorId: user._id.toString(),
        actorName: user.name,
        actorRole: user.role
      })
    });
  });
  next();
});

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "ToyJoy Express Backend",
    environment: process.env.NODE_ENV || "development",
    httpsEnforced: process.env.NODE_ENV === "production",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    whitelistedOrigins: getAllowedOrigins()
  });
});

app.use("/api/toys", toyRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/workspace", workspaceRoutes);
app.use("/api/orders", orderRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint '${req.method} ${req.url}' was not found on this server.`
  });
});

app.use(errorHandler);

export default app;
