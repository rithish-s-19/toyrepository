import { io } from "socket.io-client";

export const workspaceSocket = io(
  import.meta.env.VITE_API_BASE_URL || window.location.origin,
  {
    withCredentials: true,
    autoConnect: false,
    transports: ["websocket", "polling"],
    reconnectionAttempts: 3,
    reconnectionDelay: 3000,
    timeout: 5000
  }
);

let onlineMemberCount = 0;

workspaceSocket.on("connect", () => {
  console.info("[ToyJoy Socket.IO] Connected", workspaceSocket.id);
});

workspaceSocket.on("disconnect", (reason) => {
  console.info("[ToyJoy Socket.IO] Disconnected", reason);
});

workspaceSocket.on("connect_error", (error) => {
  console.warn("[ToyJoy Socket.IO] Offline:", error.message);
});

workspaceSocket.on("workspace:presence", ({ count }) => {
  onlineMemberCount = count;
});

export function getOnlineMemberCount() {
  return onlineMemberCount;
}
