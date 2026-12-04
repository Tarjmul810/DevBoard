// gRPC client for the Go activity-service.
// The backend calls ActivityService.Recent() to render the
// "Recent Activity" panel — no polling of the Go service's internals.
//
// If the service is unreachable, getRecentActivity() returns []
// so the API route still works (degraded, not broken).
import { credentials, loadPackageDefinition } from "@grpc/grpc-js";
// shortcut: newer @grpc/grpc-js exports loadPackageDefinition itself;
// @grpc/proto-loader only ships load/loadSync here
import { loadSync } from "@grpc/proto-loader";

import path from "node:path";

const ACTIVITY_ADDR = process.env.ACTIVITY_GRPC_ADDR || "localhost:50051";
const PROTO_PATH = path.join(
  __dirname,
  "..",
  "..",
  "..",
  "services",
  "activity-service",
  "proto",
  "activity.proto",
);

const packageDefinition = loadSync(PROTO_PATH, {
  keepCase: false,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const proto = loadPackageDefinition(packageDefinition) as any;
const ActivityService = proto.activity.v1.ActivityService;

let client: any = null;

function getClient(): any {
  if (!client) {
    client = new ActivityService(ACTIVITY_ADDR, credentials.createInsecure());
  }
  return client;
}

export interface Activity {
  id: string;
  type: string;
  projectId: number;
  actor: string;
  summary: string;
  createdAtMs: string;
}

export async function getRecentActivity(
  projectId: number,
  limit = 20,
): Promise<Activity[]> {
  return new Promise((resolve) => {
    const deadline = new Date(Date.now() + 2000); // 2s budget
    try {
      // proto-loader camelCases field names: project_id -> projectId
      getClient().Recent(
        { projectId, limit },
        { deadline },
        (err: any, res: any) => {
          if (err) {
            console.warn(
              `[activity] Recent() failed (${err.code ?? "?"}): ${err.message}`,
            );
            resolve([]); // degraded — no activity shown, page still loads
            return;
          }
          resolve(res.activities ?? []);
        },
      );
    } catch (err: any) {
      console.warn("[activity] client error:", err.message);
      resolve([]);
    }
  });
}
