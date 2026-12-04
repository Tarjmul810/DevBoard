import { Server as SocketServer, Socket } from "socket.io";
import { FastifyInstance } from "fastify";
import { createAdapter } from "@socket.io/redis-adapter";
import { FRONTEND_URL } from "../../config";
import { getRedis } from "./redis";

export async function setupSocket(server: FastifyInstance) {
  const redis = getRedis(server);

  const io = new SocketServer(server.server, {
    cors: {
      origin: FRONTEND_URL,
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true,
    },
  });

  // Redis adapter — so two API instances share rooms/broadcasts
  const subClient = redis.duplicate();
  subClient.on("error", (err) =>
    server.log.error({ err: err.message }, "Redis (sub) connection error"),
  );
  io.adapter(createAdapter(redis, subClient));

  io.on("connection", (socket: Socket) => {
    socket.on("join:project", (projectId: number) => {
      socket.join(`project:${projectId}`);
      socket.emit("join:project", projectId);
    });
  });

  server.decorate("io", io);
}