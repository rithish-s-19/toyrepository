import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import WorkspaceMessage from "./models/WorkspaceMessage.js";
import logger from "./utils/logger.js";
import { isOriginAllowed } from "./config/cors.js";

let io;
const messageWindows = new Map();

function getCookie(cookieHeader, name) {
  const cookie = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
}

function initializeRealtime(server) {
  io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (isOriginAllowed(origin)) {
          return callback(null, true);
        }
        callback(new Error("Origin is not permitted."));
      },
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    try {
      if (!process.env.JWT_SECRET) {
        logger.warn("socket.authentication.failed", { reason: "missing_jwt_secret" });
        return next(new Error("Authentication is unavailable."));
      }

      const token = getCookie(socket.handshake.headers.cookie, "token");
      if (!token) {
        logger.warn("socket.authentication.failed", { reason: "missing_cookie" });
        return next(new Error("Authentication required."));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id name role");
      if (!user) {
        logger.warn("socket.authentication.failed", { reason: "user_not_found" });
        return next(new Error("User account no longer exists."));
      }

      socket.data.user = {
        id: user._id.toString(),
        name: user.name,
        role: user.role
      };
      next();
    } catch (error) {
      logger.warn("socket.authentication.failed", {
        reason: error.name === "JsonWebTokenError" || error.name === "TokenExpiredError"
          ? "invalid_token"
          : "authentication_error",
        error: error.message
      });
      next(new Error(
        error.name === "JsonWebTokenError" || error.name === "TokenExpiredError"
          ? "Session expired. Please log in again."
          : "Unable to authenticate this connection."
      ));
    }
  });

  io.on("connection", (socket) => {
    socket.join("workspace");
    socket.join(`user:${socket.data.user.id}`);
    publishPresence();
    logger.info("user connected", {
      actorId: socket.data.user.id,
      actorName: socket.data.user.name,
      actorRole: socket.data.user.role,
      socketId: socket.id
    });
    console.log(`user connected: ${socket.id}`);

    socket.on("disconnect", (reason) => {
      logger.info("user disconnected", {
        actorId: socket.data.user.id,
        actorName: socket.data.user.name,
        socketId: socket.id,
        reason
      });
      console.log(`user disconnected: ${socket.id}`);
      publishPresence();
    });

    socket.on("chat:send", async (payload, acknowledge) => {
      const reply = typeof acknowledge === "function" ? acknowledge : () => {};
      const message = typeof payload?.message === "string"
        ? payload.message.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim()
        : "";

      if (!message || message.length > 1000) {
        logger.warn("workspace.chat.rejected", {
          actorId: socket.data.user.id,
          reason: "invalid_message"
        });
        return reply({ success: false, message: "Enter a message of 1 to 1000 characters." });
      }

      const now = Date.now();
      const userId = socket.data.user.id;
      let messageWindow = messageWindows.get(userId);
      if (!messageWindow || now - messageWindow.startedAt >= 60_000) {
        messageWindow = { startedAt: now, count: 0 };
        messageWindows.set(userId, messageWindow);
      }
      if (messageWindow.count >= 20) {
        logger.warn("workspace.chat.rejected", {
          actorId: socket.data.user.id,
          reason: "rate_limited"
        });
        return reply({ success: false, message: "Please wait before sending more messages." });
      }
      messageWindow.count += 1;

      try {
        const savedMessage = await WorkspaceMessage.create({
          actorId: socket.data.user.id,
          actorName: socket.data.user.name,
          message
        });
        const serializedMessage = savedMessage.toJSON();

        logger.info("workspace.chat.message", {
          actorId: socket.data.user.id,
          actorName: socket.data.user.name,
          actorRole: socket.data.user.role,
          messageId: savedMessage.id
        });
        io.to("workspace").emit("chat:message", serializedMessage);
        reply({ success: true, data: serializedMessage });
      } catch (error) {
        logger.error("workspace.chat.message_failed", {
          actorId: socket.data.user.id,
          error: error.message
        });
        reply({ success: false, message: "Message could not be sent. Please try again." });
      }
    });
  });

  return io;
}

function publishPresence() {
  if (!io) return;
  const userIds = new Set(
    Array.from(io.sockets.sockets.values())
      .filter((socket) => socket.rooms.has("workspace"))
      .map((socket) => socket.data.user.id)
  );
  const count = userIds.size;
  io.to("workspace").emit("workspace:presence", { count });
}

function publishActivity(activity) {
  logger.info("workspace.activity", {
    actorId: activity.actorId.toString(),
    actorName: activity.actorName,
    action: activity.action,
    entity: activity.entity,
    entityId: activity.entityId,
    summary: activity.summary
  });
  if (io) {
    io.to("workspace").emit("workspace:activity", activity.toJSON());
  }
}

function disconnectUser(userId) {
  if (io) {
    io.in(`user:${userId.toString()}`).disconnectSockets(true);
  }
}

export { initializeRealtime, publishActivity, disconnectUser };
