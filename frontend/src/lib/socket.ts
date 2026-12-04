import { io, Socket } from "socket.io-client";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

if (!backendUrl) {
  console.error("❌ Missing NEXT_PUBLIC_BACKEND_URL environment variable");
  if (typeof window !== "undefined") {
    throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured");
  }
}

export const socket: Socket = io(backendUrl!, {
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  randomizationFactor: 0.5,
  timeout: 20000,
  autoConnect: true,
});

socket.on("connect", () => {
  console.log("[Socket] Connected:", socket.id);
});

socket.on("disconnect", (reason) => {
  console.log("[Socket] Disconnected:", reason);
});

socket.on("reconnect_attempt", (attemptNumber) => {
  console.log("[Socket] Reconnection attempt:", attemptNumber);
});

socket.on("reconnect", (attemptNumber) => {
  console.log("[Socket] Reconnected after", attemptNumber, "attempts");
});

socket.on("reconnect_failed", () => {
  console.error("[Socket] Reconnection failed after max attempts");
});

socket.on("connect_error", (error) => {
  console.error("[Socket] Connection error:", error.message);
});