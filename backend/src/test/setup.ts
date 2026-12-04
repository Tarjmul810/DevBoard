// Test setup helpers for Vitest
// Uses a simple approach - no heavy testcontainers dependency needed

// In-memory PostgreSQL mock for Prisma operations
// Since PrismaClient is used, we mock the prisma client methods
// that are tested in the middleware/auth tests

// For unit tests of middleware, we mock prisma entirely
// For integration tests, a real Postgres container is needed

// JWT secret for tests
export const TEST_JWT_SECRET = "test-jwt-secret-that-is-at-least-32-characters-long";

// Database URL - will be set by test setup or CI environment
export const TEST_DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@localhost:5432/test";

// Clean state for each test
export const mockPrismaClient = {
  user: {
    create: async (data: { email: string; name?: string; password: string }) => {
      // Mock implementation - in real tests with DB, this would use prisma
      return { id: 1, email: data.email, name: data.name, password: data.password };
    },
    findUnique: async (where: { email: string }) => {
      // Mock: return null by default (user not found)
      return null;
    },
    findMany: async () => [],
    deleteMany: async () => {},
  },
  workspace: {
    create: async (data: { userId: number; name: string }) => {
      return { id: 1, name: data.name, userId: data.userId };
    },
    findMany: async (where: any) => {
      return [];
    },
    findFirst: async (where: any) => {
      return null;
    },
  },
  project: {
    create: async (data: { workspaceId: number; name: string }) => {
      return { id: 1, name: data.name, workspaceId: data.workspaceId };
    },
    findMany: async (where: any) => {
      return [];
    },
    deleteMany: async () => {
      return { count: 0 };
    },
  },
  task: {
    create: async (data: {
      projectId: number;
      userId: number;
      title: string;
      description?: string;
      order: number;
      status: string;
      priority: string;
      assigned_to: number;
    }) => {
      return { id: 1, ...data };
    },
    findMany: async (where: any) => {
      return [];
    },
    update: async (where: any, data: any) => {
      return { id: 1, ...data };
    },
    deleteMany: async (where: any) => {
      return { count: 0 };
    },
  },
  comment: {
    create: async (data: { taskId: number; content: string; userId: number }) => {
      return { id: 1, ...data, taskId: data.taskId, created_at: new Date() };
    },
    findMany: async (where: any) => {
      return [];
    },
    delete: async (where: any) => {
      return { id: 1 };
    },
  },
};