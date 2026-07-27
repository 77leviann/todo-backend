import { z } from 'zod';

export const loginBodySchema = z
  .object({
    email: z.email().max(255),
    password: z.string().min(1).max(128),
  })
  .strict();

export const registerBodySchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    npm: z.string().trim().min(3).max(50),
    email: z.email().max(255),
    password: z.string().min(6).max(128),
  })
  .strict();
