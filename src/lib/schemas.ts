import { z } from "zod";

// __ TODO SCHEMAS __
export const todoSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required").max(100, "Title is too long"),
  completed: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const createTodoSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title is too long")
    .trim(),
});

export const updateTodoSchema = z
  .object({
    title: z
      .string()
      .min(1, "Title is required")
      .max(100, "Title is too long ")
      .trim()
      .optional(),
    completed: z.boolean().optional(),
  })
  .refine((data) => data.title !== undefined || data.completed !== undefined, {
    message: "At least one field (title or completed) must be provided",
  });

export const bulkDeleteSchema = z.object({
  ids: z
    .array(z.string())
    .min(1, "At least one ID is required")
    .max(100, "Too many IDs"),
});

// Infer types from schemas
export type Todo = z.infer<typeof todoSchema>;
export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type BulkDeleteInput = z.infer<typeof bulkDeleteSchema>;

// __ AUTH SCHEMAS __
export const signUpSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "password must be at least 6 characters"),
});

export const signInSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "password must be at least 6 characters"),
});

export const emailLinkSchema = z.object({
  email: z.email("invalid email address"),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type EmailLinkInput = z.infer<typeof emailLinkSchema>;
