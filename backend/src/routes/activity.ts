import { FastifyPluginAsync } from "fastify";
import { authMiddlware, projectAccess } from "../middleware";
import { getRecentActivity } from "../plugins/activity";

// GET /activity/:projectId — recent activity for a project.
// Reads from the Go activity-service over gRPC. If the service is
// down the route returns an empty list, not an error.
const activityRoutes: FastifyPluginAsync = async (server) => {
  server.get(
    "/activity/:id",
    { preHandler: [authMiddlware, projectAccess] },
    async (request, reply) => {
      const projectId = request.user.projectId as number;
      const limit = Math.min(
        parseInt((request.query as { limit?: string }).limit || "20", 10),
        100,
      );

      const activities = await getRecentActivity(projectId, limit);

      return reply.status(200).send({
        success: true,
        activities,
      });
    },
  );
};

export default activityRoutes;
