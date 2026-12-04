import { FastifyPluginAsync } from "fastify";
import zod from "zod";
import { prisma } from "../../db";
import { authMiddlware, workspaceAccess } from "../middleware";
import { paginationQuerySchema, cursorPagination } from "../plugins/shared";
import { validateName } from "../sanitize";

const projectSchema = zod.object({
  name: zod.string(),
});

const projectRoutes: FastifyPluginAsync = async (server) => {
  server.post(
    "/project/:id",
    { preHandler: [authMiddlware, workspaceAccess] },
    async (request, reply) => {
      const parsed = projectSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: "Invalid request body",
        });
      }

      const workspaceId = request.user.workspaceId as number;
      const validatedName = validateName(parsed.data.name);

      try {
        const project = await prisma.project.create({
          data: { workspaceId, name: validatedName },
        });

        return reply.status(200).send({
          success: true,
          message: "Project created successfully",
          project,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to create project",
        });
      }
    },
  );

  server.get(
    "/project/:id",
    { preHandler: [authMiddlware, workspaceAccess] },
    async (request, reply) => {
      const workspaceId = request.user.workspaceId as number;
      const { cursor, limit } = paginationQuerySchema.parse(request.query);

      try {
        const result = await prisma.project.findMany({
          where: { workspaceId },
          take: limit + 1,
          ...(cursor && {
            cursor: { id: parseInt(cursor, 10) },
            skip: 1,
          }),
          orderBy: { id: "asc" },
        });

        const { items: projects, nextCursor } = cursorPagination(result, limit);

        return reply.status(200).send({
          success: true,
          message: "Project found successfully",
          projects,
          nextCursor,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to find projects",
        });
      }
    },
  );

  server.delete(
    "/project/:id",
    { preHandler: [authMiddlware, workspaceAccess] },
    async (request, reply) => {
      const parsed = projectSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: "Invalid request body",
        });
      }

      const workspaceId = request.user.workspaceId as number;
      const userId = request.user.userId;
      const { name } = parsed.data;

      try {
        const owner = await prisma.workspace.findFirst({
          where: { id: workspaceId, userId },
        });

        if (!owner) {
          return reply.status(401).send({
            success: false,
            message: "Unauthorized",
          });
        }

        const projects = await prisma.project.deleteMany({
          where: { workspaceId, name },
        });

        return reply.status(200).send({
          success: true,
          message: "Project deleted successfully",
          projects,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to delete projects",
        });
      }
    },
  );
};

export default projectRoutes;