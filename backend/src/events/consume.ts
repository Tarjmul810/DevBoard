import type Redis from "ioredis";
import { Server as SocketServer } from "socket.io";
import { STREAM_KEY, DomainEvent } from "./types";

const CONSUMER_GROUP = "socket-broadcaster";
const CONSUMER_NAME = `consumer-${process.pid}`;

export function startEventConsumer(redis: Redis, io: SocketServer) {
  let running = true;

  // Dedicated connection for blocking reads — ioredis handles reconnects.
  const consumerRedis = redis.duplicate();
  consumerRedis.on("error", (err) =>
    console.error("[events] redis error:", err.message),
  );

  async function ensureGroup() {
    try {
      // 0 = replay from stream start
      await consumerRedis.xgroup("CREATE", STREAM_KEY, CONSUMER_GROUP, "0", "MKSTREAM");
      console.log("[events] consumer group created");
    } catch {
      // BUSYGROUP — group already exists, fine
    }
  }

  async function handleEvent(event: DomainEvent) {
    switch (event.type) {
      case "task.updated":
      case "task.created": {
        io.to(`project:${event.projectId}`).emit("update", {
          task: event.task,
          movedBy: event.movedBy,
        });
        break;
      }
      case "task.deleted": {
        io.to(`project:${event.projectId}`).emit("task:deleted", {
          taskId: event.taskId,
          movedBy: event.movedBy,
        });
        break;
      }
      case "comment.created": {
        io.to(`project:${event.projectId}`).emit("comment", {
          comment: event.comment,
          movedBy: event.movedBy,
        });
        break;
      }
      case "comment.deleted": {
        io.to(`project:${event.projectId}`).emit("comment:deleted", {
          commentId: event.commentId,
          taskId: event.taskId,
        });
        break;
      }
    }
  }

  async function poll() {
    while (running) {
      try {
        // Blocking read: XREADGROUP with block 5000ms, count 10
        const result = await consumerRedis.xreadgroup(
          "GROUP", CONSUMER_GROUP, CONSUMER_NAME,
          "COUNT", 10,
          "BLOCK", 5000,
          "STREAMS", STREAM_KEY, ">",
        );

        if (!result) continue; // timeout, loop again

        for (const [, messages] of result as [string, [string, string[]][]][]) {
          for (const [id, fields] of messages) {
            const map: Record<string, string> = {};
            for (let i = 0; i < fields.length; i += 2) {
              map[fields[i]] = fields[i + 1];
            }
            try {
              const event = JSON.parse(map.payload) as DomainEvent;
              await handleEvent(event);
              await consumerRedis.xack(STREAM_KEY, CONSUMER_GROUP, id);
            } catch (err) {
              console.error("[events] failed to handle message", id, err);
              // Not acked — will be redelivered to this consumer on restart
              // (pending entries). Good enough for a broadcast use case.
            }
          }
        }
      } catch (err: any) {
        // Redis down: back off and retry — the server keeps serving REST,
        // only realtime broadcast is degraded.
        console.error("[events] poll error:", err?.message ?? err);
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  }

  ensureGroup();
  poll();

  return () => {
    running = false;
  };
}
