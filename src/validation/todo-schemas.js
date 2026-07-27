import { z } from 'zod';

const completionSchema = z
  .union([z.boolean(), z.literal(0), z.literal(1)])
  .transform((value) => value === true || value === 1);

export const todoIdParamsSchema = z
  .object({
    id: z.coerce.number().int().positive(),
  })
  .strict();

export const listTodoQuerySchema = z
  .object({
    status: z.enum(['all', 'active', 'completed']).default('all'),
    q: z.string().trim().max(100).optional(),
  })
  .strict();

export const createTodoBodySchema = z
  .object({
    title: z.string().trim().min(1).max(255),
    isCompleted: completionSchema.optional().default(false),
    priority: z.coerce.number().int().min(1).max(5),
  })
  .strict();

export const updateTodoBodySchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    isCompleted: completionSchema.optional(),
    priority: z.coerce.number().int().min(1).max(5).optional(),
  })
  .strict()
  .refine((body) => Object.keys(body).length > 0, {
    message: 'At least one field must be provided',
  });
