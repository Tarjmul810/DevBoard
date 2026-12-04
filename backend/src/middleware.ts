import { FastifyRequest, FastifyReply } from "fastify";
import jwt, { JwtPayload } from "jsonwebtoken";
import { SECRET } from "../config";
import { prisma } from "../db";

declare module "fastify" {
  interface FastifyRequest {
    user: {
      userId: number;
      workspaceId?: number;
      projectId?: number;
      taskId?: number;
    };
  }
}

interface AuthenticatedRequest extends FastifyRequest {
  user: {
    userId: number;
    workspaceId?: number;
    projectId?: number;
    taskId?: number;
  };
}

interface ParamsWithId {
  id: string;
}

export const authMiddlware = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const token = request.headers.authorization?.split(" ")[1];
    if (!token)
      return reply
        .status(401)
        .send({ success: false, message: "Unauthorized" });

    const decoded = jwt.verify(token, SECRET) as JwtPayload;

    if (!decoded || !decoded.id)
      return reply.status(401).send({
        success: false,
        message: "Invalid token",
      });

    (request as AuthenticatedRequest).user = { userId: decoded.id as number };
  } catch (error) {
    return reply.status(401).send({
      success: false,
      message: "Unauthorized",
    });
  }
};

export const workspaceAccess = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const authRequest = request as AuthenticatedRequest;
  const userId = authRequest.user.userId;
  const params = authRequest.params as ParamsWithId;
  const workspaceId = parseInt(params.id, 10);

  if (isNaN(workspaceId)) {
    return reply.status(400).send({
      success: false,
      message: "Invalid workspace ID",
    });
  }

  try {
    const access = await prisma.member.findFirst({
      where: {
        workspaceId,
        OR: [
          { userId },
          { workspace: { userId } },
        ],
      },
    });

    if (!access)
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });

    authRequest.user.workspaceId = workspaceId;
  } catch (error) {
    console.error("workspaceAccess error:", error);
    return reply.status(500).send({
      success: false,
      message: "Internal server error",
    });
  }
};

export const projectAccess = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const authRequest = request as AuthenticatedRequest;
  const userId = authRequest.user.userId;
  const params = authRequest.params as ParamsWithId;
  const projectId = parseInt(params.id, 10);

  if (isNaN(projectId)) {
    return reply.status(400).send({
      success: false,
      message: "Invalid project ID",
    });
  }

  try {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        workspace: {
          OR: [
            { userId },
            { member: { some: { userId } } },
          ],
        },
      },
    });

    if (!project)
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });

    authRequest.user.workspaceId = project.workspaceId;
    authRequest.user.projectId = projectId;
  } catch (error) {
    console.error("projectAccess error:", error);
    return reply.status(500).send({
      success: false,
      message: "Internal server error",
    });
  }
};

export const taskAccess = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const authRequest = request as AuthenticatedRequest;
  const userId = authRequest.user.userId;
  const params = authRequest.params as ParamsWithId;
  const taskId = parseInt(params.id, 10);

  if (isNaN(taskId)) {
    return reply.status(400).send({
      success: false,
      message: "Invalid task ID",
    });
  }

  try {
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        project: {
          workspace: {
            OR: [
              { userId },
              { member: { some: { userId } } },
            ],
          },
        },
      },
    });

    if (!task)
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });

    authRequest.user.projectId = task.projectId;
    authRequest.user.taskId = task.id;
  } catch (error) {
    console.error("taskAccess error:", error);
    return reply.status(500).send({
      success: false,
      message: "Internal server error",
    });
  }
};