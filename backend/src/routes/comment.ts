import { FastifyPluginAsync } from "fastify";
import zod from "zod";
import { prisma } from "../../db";
import { authMiddlware, taskAccess } from "../middleware";
import { validateComment } from "../sanitize";
import { publishEvent } from "../events/publish";

const createCommentSchema = zod.object({
  content: zod.string().min(1),
  socketId: zod.string().optional(),
});

// Shared formatter so REST responses and socket events always match
export function formatComment(comment: {
  id: number;
  content: string;
  taskId: number;
  created_at: Date;
  userId: number;
  user?: { name?: string | null } | null;
}) {
  return {
    id: comment.id,
    content: comment.content,
    taskId: comment.taskId.toString(),
    created_at: comment.created_at.toISOString(),
    userId: comment.userId.toString(),
    user: {
      name: comment.user?.name || "Unknown",
    },
  };
}

const commentRoutes: FastifyPluginAsync = async (server) => {
  server.post(
    "/comment/:id",
    { preHandler: [authMiddlware, taskAccess] },
    async (request, reply) => {
      const taskId = request.user.taskId as number;
      const projectId = request.user.projectId as number;
      const userId = request.user.userId;

      const parsed = createCommentSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: "Invalid request body",
        });
      }

      const { content, socketId } = parsed.data;
      const validatedContent = validateComment(content);

      try {
        const comment = await prisma.comment.create({
          data: { taskId, content: validatedContent, userId },
          include: {
            user: { select: { name: true } },
          },
        });

        // REST → DB → broker (Redis stream) → consumer → socket
        await publishEvent(server.redis, {
          type: "comment.created",
          projectId,
          comment: formatComment(comment),
          movedBy: socketId,
        });

        return reply.status(200).send({
          success: true,
          message: "Comment created successfully",
          comment: formatComment(comment),
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to create comment",
        });
      }
    },
  );

  server.get(
    "/comment/:id",
    { preHandler: [authMiddlware, taskAccess] },
    async (request, reply) => {
      const taskId = request.user.taskId as number;

      try {
        const comments = await prisma.comment.findMany({
          where: { taskId },
          include: {
            user: { select: { name: true } },
          },
          orderBy: { created_at: "asc" },
        });

        return reply.status(200).send({
          success: true,
          message: "Comments found successfully",
          comments: comments.map(formatComment),
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to find comments",
        });
      }
    },
  );

  server.delete(
    "/comment/:commentId",
    { preHandler: [authMiddlware, taskAccess] },
    async (request, reply) => {
      const commentId = parseInt(
        (request.params as { commentId: string }).commentId,
        10,
      );
      const userId = request.user.userId as number;
      const projectId = request.user.projectId as number;

      try {
        // userId in the where clause ensures users can only delete their own comments
        const comment = await prisma.comment.delete({
          where: { id: commentId, userId },
          include: {
            user: { select: { name: true } },
          },
        });

        // REST → DB → broker (Redis stream) → consumer → socket
        await publishEvent(server.redis, {
          type: "comment.deleted",
          projectId,
          commentId: String(commentId),
          taskId: String(comment.taskId),
        });

        return reply.status(200).send({
          success: true,
          message: "Comment deleted successfully",
          comment: formatComment(comment),
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to delete comment",
        });
      }
    },
  );
};

export default commentRoutes;