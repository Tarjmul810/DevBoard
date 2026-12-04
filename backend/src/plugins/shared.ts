import zod from "zod";

// Shared pagination query schema
export const paginationQuerySchema = zod.object({
  cursor: zod.string().optional(),
  limit: zod
    .string()
    .optional()
    .transform((val) => Math.min(parseInt(val || "20", 10), 100)),
});

export const taskQuerySchema = paginationQuerySchema.extend({
  status: zod.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]).optional(),
});

// Cursor pagination helper — returns take/skip and computes nextCursor
export function cursorPagination<T extends { id: number }>(
  items: T[],
  limit: number,
): { items: T[]; nextCursor?: string } {
  let nextCursor: string | undefined;
  if (items.length > limit) {
    const nextItem = items.pop();
    nextCursor = String(nextItem!.id);
  }
  return { items, nextCursor };
}

export function parseCursor(cursor?: string): { take: number; skip?: number; cursor?: { id: number } } & Record<string, unknown> {
  return {
    take: 0, // set by caller
    ...(cursor && {
      cursor: { id: parseInt(cursor, 10) },
      skip: 1,
    }),
  };
}
