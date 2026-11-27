import { createZodDto } from '@anatine/zod-nestjs';
import { z } from 'zod';

export const resetPasswordSchema = z.object({
  email: z
    .string({ message: 'Email is required' })
    .email({ message: 'Invalid email address' }),
  token: z.string({ message: 'Token is required' }),
  password: z
    .string({ message: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /(?=.*\d)(?=.*\W)/,
      'Password must contain a number and special character',
    ),
});

export class ResetPasswordDto extends createZodDto(resetPasswordSchema) {}
