import path from "node:path";
import { fileURLToPath } from "node:url";
import winston from "winston";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(__dirname, "..", "logs", "error.log"),
      level: "error"
    }),
    new winston.transports.File({
      filename: path.join(__dirname, "..", "logs", "activity.log")
    })
  ]
});

export default logger;
