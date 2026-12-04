import { FastifyPluginAsync } from "fastify";
import zod from "zod";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { prisma } from "../../db";
import { SECRET } from "../../config";
import { AuthBody } from "../plugins/types";

const bodySchema = zod.object({
  name: zod.string().optional(),
  email: zod.email(),
  password: zod.string().min(6),
});

const authRoutes: FastifyPluginAsync = async (server) => {
  server.post(
    "/signup",
    {
      config: {
        rateLimit: { max: 5, timeWindow: "1 minute" },
      },
    },
    async (request, reply) => {
      const parsed = bodySchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: "Invalid request body",
        });
      }

      const { name, email, password } = parsed.data;

      try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
          return reply.status(400).send({
            success: false,
            message: "User already exists",
          });
        }

        const user = await prisma.user.create({
          data: { name, email, password: hashedPassword },
        });

        const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "1d" });

        return reply.status(201).send({
          success: true,
          message: "User created successfully",
          token,
        });
      } catch (error) {
        console.log("error", error)
        return reply.status(500).send({
          success: false,
          message: "Internal server error",
          error: error
        });
      }
    },
  );

  server.post(
    "/signin",
    {
      config: {
        rateLimit: { max: 5, timeWindow: "1 minute" },
      },
    },
    async (request, reply) => {
      const parsed = bodySchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: "Invalid request body",
        });
      }

      const { email, password } = parsed.data;

      try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          return reply.status(400).send({
            success: false,
            message: "User not found",
          });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
          return reply.status(400).send({
            success: false,
            message: "Invalid password",
          });
        }

        const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "1d" });

        return reply.status(200).send({
          success: true,
          message: "User logged in successfully",
          data: { token, user },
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
};

export default authRoutes;