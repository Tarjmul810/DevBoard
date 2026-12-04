import { FastifyPluginAsync } from "fastify";
import zod from "zod";
import { prisma } from "../../db";
import { authMiddlware, projectAccess, taskAccess } from "../middleware";
import { taskQuerySchema, cursorPagination } from "../plugins/shared";
import { validateTitle, validateDescription } from "../sanitize";
import { publishEvent } from "../events/publish";

const createTaskSchema = zod.object({
  title: zod.string(),
  description: zod.string().optional(),
  order: zod.number(),
  status: zod.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]),
  priority: zod.enum(["LOW", "MEDIUM", "HIGH"]),
  assigned_to: zod.number(),
});

const updateTaskSchema = zod.object({
  title: zod.string().optional(),
  description: zod.string().optional(),
  order: zod.number().optional(),
  status: zod.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]).optional(),
  priority: zod.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  assigned_to: zod.number().optional(),
  socketId: zod.string().optional(),
});

const taskRoutes: FastifyPluginAsync = async (server) => {
  server.post(
    "/task/:id",
    { preHandler: [authMiddlware, projectAccess] },
    async (request, reply) => {
      const parsed = createTaskSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: "Invalid request body",
        });
      }

      const projectId = request.user.projectId as number;
      const userId = request.user.userId;
      const { title, description, order, status, priority, assigned_to } = parsed.data;

      // Validate user input
      const validatedTitle = validateTitle(title);
      const validatedDescription = validateDescription(description);

      try {
        const task = await prisma.task.create({
          data: {
            projectId,
            userId,
            title: validatedTitle,
            description: validatedDescription,
            order,
            status,
            priority,
            assigned_to,
          },
        });

        return reply.status(200).send({
          success: true,
          message: "Task created successfully",
          task,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to create task",
        });
      }
    },
  );

  server.get(
    "/task/:id",
    { preHandler: [authMiddlware, projectAccess] },
    async (request, reply) => {
      const projectId = request.user.projectId as number;
      const { status, cursor, limit } = taskQuerySchema.parse(request.query);

      try {
        const where: {
          projectId: number;
          status?: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
        } = { projectId };
        if (status) where.status = status;

        const result = await prisma.task.findMany({
          where,
          orderBy: { order: "asc" },
          take: limit + 1,
          ...(cursor && {
            cursor: { id: parseInt(cursor, 10) },
            skip: 1,
          }),
        });

        const { items: tasks, nextCursor } = cursorPagination(result, limit);

        return reply.status(200).send({
          success: true,
          message: "Tasks found successfully",
          tasks,
          nextCursor,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to find tasks",
        });
      }
    },
  );

  server.put(
    "/task/:id",
    { preHandler: [authMiddlware, taskAccess] },
    async (request, reply) => {
      const taskId = request.user.taskId as number;
      const projectId = request.user.projectId as number;

      const parsed = updateTaskSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: "Invalid request body",
        });
      }

      const { title, description, order, status, priority, assigned_to, socketId } =
        parsed.data;

      // Validate user input
      const validatedTitle = title ? validateTitle(title) : undefined;
      const validatedDescription = description
        ? validateDescription(description)
        : undefined;

      // socketId is transport-only — never a Task column
      const data = Object.fromEntries(
        Object.entries({
          title: validatedTitle,
          description: validatedDescription,
          order,
          status,
          priority,
          assigned_to,
        }).filter(([, value]) => value !== undefined),
      );

      try {
        const updatedTask = await prisma.task.update({
          where: { id: taskId, projectId },
          data,
        });

        // REST → DB → broker (Redis stream) → consumer → socket
        await publishEvent(server.redis, {
          type: "task.updated",
          projectId,
          task: updatedTask,
          movedBy: socketId,
        });

        return reply.status(200).send({
          success: true,
          message: "Task updated successfully",
          updatedTask,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to update task",
        });
      }
    },
  );

  server.delete(
    "/task/:id",
    { preHandler: [authMiddlware, taskAccess] },
    async (request, reply) => {
      const taskId = request.user.taskId as number;
      const projectId = request.user.projectId as number;
      const socketId = (request.body as { socketId?: string } | undefined)?.socketId;

      try {
        await prisma.task.deleteMany({
          where: { id: taskId, projectId },
        });

        // REST → DB → broker (Redis stream) → consumer → socket
        await publishEvent(server.redis, {
          type: "task.deleted",
          projectId,
          taskId: String(taskId),
          movedBy: socketId,
        });

        return reply.status(200).send({
          success: true,
          message: "Task deleted successfully",
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          message: "Unable to delete task",
        });
      }
    },
  );
};

export default taskRoutes;