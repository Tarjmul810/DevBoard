import { Server as SocketServer } from "socket.io";
import { FastifyInstance } from "fastify";
import type Redis from "ioredis";

// Augment Fastify with our Socket.io instance and Redis client
declare module "fastify" {
  interface FastifyInstance {
    io: SocketServer;
    redis: Redis;
  }
}

export interface AuthBody {
  name?: string;
  email: string;
  password: string;
}

export interface WorkspaceBody {
  name: string;
}

export interface TaskBody {
  title?: string;
  description?: string;
  order?: number;
  status?: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  priority?: "LOW" | "MEDIUM" | "HIGH";
  assigned_to?: number;
  socketId?: string;
}
