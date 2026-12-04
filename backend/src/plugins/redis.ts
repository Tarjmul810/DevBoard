import { FastifyInstance } from "fastify";
import Redis from "ioredis";
import { REDIS_URL } from "../../config";

export async function setupRedis(server: FastifyInstance): Promise<Redis> {
  const redis = new Redis(REDIS_URL!, {
    // null = failed commands stay queued/reject individually instead of
    // crashing the process when Redis is temporarily down
    maxRetriesPerRequest: null,
    retryStrategy: (times) => Math.min(times * 500, 5000),
    lazyConnect: false,
  });

  redis.on("error", (err) => {
    server.log.error({ err: err.message }, "Redis connection error");
  });

  redis.on("connect", () => {
    server.log.info("Redis connected");
  });

  server.addHook("onClose", async () => {
    await redis.quit();
  });

  server.decorate("redis", redis);
  return redis;
}

// For plugins that need the connection (e.g. socket adapter)
export function getRedis(server: FastifyInstance): Redis {
  return (server as any).redis as Redis;
}
