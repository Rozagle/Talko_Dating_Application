import { z } from 'zod';

export const friendRequestSchema = z.object({
  id: z.string().length(24, "Please enter a valid user ID"), // MongoDB ObjectId length
});