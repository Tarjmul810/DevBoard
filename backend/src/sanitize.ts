// Input validation and sanitization using Zod
// Replaces DOMPurify + jsdom for lighter weight and faster cold starts

import zod from "zod";

// Length limits for different input types
const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_COMMENT_LENGTH = 5000;
const MAX_NAME_LENGTH = 100;

// Schemas for validation
export const titleSchema = zod.string().max(MAX_TITLE_LENGTH);
export const descriptionSchema = zod.string().max(MAX_DESCRIPTION_LENGTH).optional();
export const commentSchema = zod.string().max(MAX_COMMENT_LENGTH);
export const nameSchema = zod.string().max(MAX_NAME_LENGTH).min(1);

// Sanitize text by removing control characters and trimming
export function sanitizeText(input: string): string {
  return input
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "") // Remove control chars
    .trim();
}

// Sanitize comment - allows basic text, removes control chars
export function sanitizeComment(input: string): string {
  return sanitizeText(input);
}

function formatZodError(error: zod.ZodError): string {
  return error.issues.map((e) => `${e.path.join(".")}: ${e.message}`).join(", ");
}

// Validate and sanitize title
export function validateTitle(input: string): string {
  const sanitized = sanitizeText(input);
  const result = titleSchema.safeParse(sanitized);
  if (!result.success) {
    throw new Error(`Title validation failed: ${formatZodError(result.error)}`);
  }
  return sanitized;
}

// Validate and sanitize description
export function validateDescription(input: string | undefined): string | undefined {
  if (!input) return undefined;
  const sanitized = sanitizeText(input);
  const result = descriptionSchema.safeParse(sanitized);
  if (!result.success) {
    throw new Error(`Description validation failed: ${formatZodError(result.error)}`);
  }
  return sanitized;
}

// Validate and sanitize comment
export function validateComment(input: string): string {
  const sanitized = sanitizeComment(input);
  const result = commentSchema.safeParse(sanitized);
  if (!result.success) {
    throw new Error(`Comment validation failed: ${formatZodError(result.error)}`);
  }
  return sanitized;
}

// Validate and sanitize name (workspace/project)
export function validateName(input: string): string {
  const sanitized = sanitizeText(input);
  const result = nameSchema.safeParse(sanitized);
  if (!result.success) {
    throw new Error(`Name validation failed: ${formatZodError(result.error)}`);
  }
  return sanitized;
}