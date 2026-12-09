import path from "node:path";
import http from "node:http";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import seedAdmin from "./config/seedAdmin.js";
import { initializeRealtime } from "./realtime.js";
import logger from "./utils/logger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

const PORT = process.env.PORT || 5000;

connectDB()
  .then(async () => {
    await seedAdmin();
    const server = http.createServer(app);
    server.on("error", (error) => {
      const message = error.code === "EADDRINUSE"
        ? `Port ${PORT} is already in use. The ToyJoy API may already be running. Use the existing server, or stop that specific process before starting another instance.`
        : `ToyJoy API failed to listen on port ${PORT}: ${error.message}`;

      logger.error("server.listen.failed", {
        port: PORT,
        code: error.code || "UNKNOWN"
      });

      console.error(message);
      process.exitCode = 1;
      mongoose.disconnect()
        .catch((disconnectError) => {
          logger.error("server.database_disconnect.failed", {
            error: disconnectError.name
          });
        })
        .finally(() => logger.end());
    });

    server.listen(PORT, () => {
      initializeRealtime(server);
      console.log(`ToyJoy Express Backend running on http://localhost:${PORT}`);
      console.log(`Toys API: http://localhost:${PORT}/api/toys`);
      console.log(`Users API: http://localhost:${PORT}/api/users`);
      console.log(`Tasks API: http://localhost:${PORT}/api/tasks`);
      console.log(`Workspace API: http://localhost:${PORT}/api/workspace`);
    });
  })
  .catch((error) => {
    console.error("Failed to connect to MongoDB:", error.message);
    logger.error("server.database_connection.failed", {
      error: error.name
    });
    process.exitCode = 1;
    logger.end();
  });