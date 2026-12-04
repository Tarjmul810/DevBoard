// Event types published to Redis streams — the "broker"
// Using Redis Streams instead of Redpanda/Kafka: same producer/consumer
// pattern, zero extra infra since Redis is already required (step 4).
// shortcut: Redis Streams are not Kafka-compatible, <when to upgrade: if you
// need consumer groups across many service instances with replay guarantees,
// swap publishEvent/consumeEvents for a Redpanda client — event shapes stay identical>

export type DomainEvent =
  | { type: "task.updated"; projectId: number; task: unknown; movedBy?: string }
  | { type: "task.created"; projectId: number; task: unknown; movedBy?: string }
  | { type: "task.deleted"; projectId: number; taskId: string; movedBy?: string }
  | { type: "comment.created"; projectId: number; comment: unknown; movedBy?: string }
  | { type: "comment.deleted"; projectId: number; commentId: string; taskId: string };

export const STREAM_KEY = "devboard:events";
