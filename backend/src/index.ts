import fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { FRONTEND_URL, PORT } from "../config";
import { validateEnv } from "./plugins/env";
import { setupRedis } from "./plugins/redis";
import { setupSocket } from "./plugins/socket";
import { startEventConsumer } from "./events/consume";
import authRoutes from "./routes/auth";
import workspaceRoutes from "./routes/workspace";
import projectRoutes from "./routes/project";
import taskRoutes from "./routes/task";
import commentRoutes from "./routes/comment";
import activityRoutes from "./routes/activity";

// Fail fast if required env vars are missing or JWT_SECRET is too short
validateEnv();

const server = fastify({
  trustProxy: true,
});

await server.register(cors, {
  origin: FRONTEND_URL,
  methods: ["GET", "POST", "PUT", "DELETE"],
});

await server.register(rateLimit, {
  global: true,
  max: 100,
  timeWindow: "1 minute",
  keyGenerator: (request) => request.ip,
});

// Redis first — socket adapter depends on it
await setupRedis(server);

// Socket.io — decorated as server.io so routes can broadcast
await setupSocket(server);

// Event consumer: REST publishes to Redis stream, consumer broadcasts to sockets
startEventConsumer(server.redis, server.io);

// Register route plugins
await server.register(authRoutes);
await server.register(workspaceRoutes);
await server.register(projectRoutes);
await server.register(taskRoutes);
await server.register(commentRoutes);
await server.register(activityRoutes);

const start = async () => {
  try {
    await server.listen({
      port: PORT,
      host: "0.0.0.0",
    });
    console.log(`✅ Server listening on port ${PORT}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();