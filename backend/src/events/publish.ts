import type Redis from "ioredis";
import { STREAM_KEY, DomainEvent } from "./types";

// Publish an event to the Redis stream. Fire-and-forget from the request
// path — a failed publish must not fail the HTTP response (the DB write
// already succeeded). The outbox table (optional roadmap item) would close
// the gap between DB write and publish; skipped for now.
export async function publishEvent(
  redis: Redis,
  event: DomainEvent,
): Promise<void> {
  try {
    await redis.xadd(
      STREAM_KEY,
      "*",
      "type", event.type,
      "payload", JSON.stringify(event),
    );
  } catch (err) {
    console.error("[events] publish failed (event dropped):", err);
  }
}
