import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";

describe("Auth endpoints", () => {
  let server: any;

  beforeAll(async () => {
    const fastify = require("fastify");
    server = fastify({ logger: false });
    await server.register(require("@fastify/cors"), { origin: true });
    await server.register(require("@fastify/rate-limit"), {
      global: true,
      max: 1000,
      timeWindow: "1 minute",
    });
    const authRoutes = (await import("../routes/auth")).default;
    await server.register(authRoutes);
  });

  afterAll(async () => {
    await server.close();
  });

  beforeEach(async () => {
    // Reset database state
  });

  it("signup creates a new user and returns JWT token", async () => {
    const response = await server.inject({
      method: "POST",
      url: "/signup",
      payload: {
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(true);
    expect(body.token).toBeDefined();
    expect(body.message).toBe("User created successfully");
  });

  it("signup rejects duplicate email", async () => {
    await server.inject({
      method: "POST",
      url: "/signup",
      payload: {
        email: "duplicate@test.com",
        password: "password123",
        name: "Test User",
      },
    });

    const response = await server.inject({
      method: "POST",
      url: "/signup",
      payload: {
        email: "duplicate@test.com",
        password: "password123",
        name: "Test User 2",
      },
    });

    expect(response.statusCode).toBe(400);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(false);
    expect(body.message).toBe("User already exists");
  });

  it("signin returns token for valid credentials", async () => {
    await server.inject({
      method: "POST",
      url: "/signup",
      payload: {
        email: "signin@test.com",
        password: "password123",
        name: "Signin User",
      },
    });

    const response = await server.inject({
      method: "POST",
      url: "/signin",
      payload: {
        email: "signin@test.com",
        password: "password123",
      },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(true);
    expect(body.token).toBeDefined();
  });

  it("signin rejects invalid password", async () => {
    await server.inject({
      method: "POST",
      url: "/signup",
      payload: {
        email: "signin@test.com",
        password: "password123",
        name: "Test User",
      },
    });

    const response = await server.inject({
      method: "POST",
      url: "/signin",
      payload: {
        email: "signin@test.com",
        password: "wrongpassword",
      },
    });

    expect(response.statusCode).toBe(400);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(false);
    expect(body.message).toBe("Invalid password");
  });

  it("signin rejects unknown user", async () => {
    const response = await server.inject({
      method: "POST",
      url: "/signin",
      payload: {
        email: "unknown@test.com",
        password: "password123",
      },
    });

    expect(response.statusCode).toBe(400);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(false);
    expect(body.message).toBe("User not found");
  });
});