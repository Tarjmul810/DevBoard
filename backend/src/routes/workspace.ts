import { FastifyPluginAsync } from "fastify";
import zod from "zod";
import { prisma } from "../../db";
import { authMiddlware, workspaceAccess } from "../middleware";
import { paginationQuerySchema, cursorPagination } from "../plugins/shared";
import { validateName } from "../sanitize";

const workspaceSchema = zod.object({
  name: zod.string(),
});

const workspaceRoutes: FastifyPluginAsync = async (server) => {
  server.post(
    "/workspace",
    { preHandler: authMiddlware },
    async (request, reply) => {
      const parsed = workspaceSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: "Invalid request body",
        });
      }

      const userId = request.user.userId;
      const validatedName = validateName(parsed.data.name);

      try {
        const workspace = await prisma.workspace.create({
          data: { userId, name: validatedName },
        });
        return reply.status(200).send({
          success: true,
          message: "Workspace created successfully",
          workspace,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Internal server error",
        });
      }
    },
  );

  server.get(
    "/workspace",
    { preHandler: authMiddlware },
    async (request, reply) => {
      const userId = request.user.userId;
      const { cursor, limit } = paginationQuerySchema.parse(request.query);

      try {
        const result = await prisma.workspace.findMany({
          where: {
            OR: [{ userId }, { member: { some: { userId } } }],
          },
          include: {
            _count: {
              select: { member: true, projects: true },
            },
          },
          take: limit + 1,
          ...(cursor && {
            cursor: { id: parseInt(cursor, 10) },
            skip: 1,
          }),
          orderBy: { id: "asc" },
        });

        const { items: workspaces, nextCursor } = cursorPagination(result, limit);

        return reply.status(200).send({
          success: true,
          message: "Workspace found successfully",
          workspaces,
          nextCursor,
        });
      } catch (error) {
        console.log(error);
        return reply.status(500).send({
          success: false,
          message: "Internal server error",
        });
      }
    },
  );

  // MEMBER ROUTES
  server.post(
    "/workspace/:id/members",
    { preHandler: authMiddlware },
    async (request, reply) => {
      const userId = request.user.userId;
      const workspaceId = parseInt((request.params as { id: string }).id, 10);
      const { email } = request.body as { email: string };

      try {
        const workspace = await prisma.workspace.findFirst({
          where: { id: workspaceId },
        });

        if (!workspace) {
          return reply.status(400).send({
            success: false,
            message: "Workspace not found",
          });
        }

        if (workspace.userId !== userId) {
          return reply.status(401).send({
            success: false,
            message: "Unauthorized",
          });
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          return reply.status(400).send({
            success: false,
            message: "User not found",
          });
        }

        const existingMember = await prisma.member.findFirst({
          where: { workspaceId, userId: user.id },
        });

        if (existingMember) {
          return reply.status(400).send({
            success: false,
            message: "Member already exists",
          });
        }

        const member = await prisma.member.create({
          data: { workspaceId: workspace.id, userId: user.id },
        });

        return reply.status(200).send({
          success: true,
          message: "Member added successfully",
          member,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(400).send({
          success: false,
          message: "Unable to add member",
        });
      }
    },
  );

  server.get(
    "/workspace/:id/members",
    { preHandler: [authMiddlware, workspaceAccess] },
    async (request, reply) => {
      const workspaceId = request.user.workspaceId;

      try {
        const members = await prisma.member.findMany({
          where: { workspaceId },
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        });

        return reply.status(200).send({
          success: true,
          message: "Member found successfully",
          members,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to find members",
        });
      }
    },
  );
};

export default workspaceRoutes;