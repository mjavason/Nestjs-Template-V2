import { z } from 'zod';

export const booleanStringSchema = z
  .string()
  .refine((val) => val === 'true' || val === 'false', {
    message: 'Invalid boolean string, must be "true" or "false"',
  });
