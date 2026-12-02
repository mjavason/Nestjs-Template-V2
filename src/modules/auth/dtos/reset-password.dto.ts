import { createZodDto } from '@anatine/zod-nestjs';
import { UserTypeEnum } from '@common/types/user/user.type';
import { z } from 'zod';

export const resetPasswordSchema = z.object({
  email: z
    .string({ message: 'Email is required' })
    .email({ message: 'Invalid email address' }),
  code: z.string({ message: 'Code is required' }),
  userType: z.nativeEnum(UserTypeEnum, { message: 'Invalid user type' }),
  password: z
    .string({ message: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /(?=.*\d)(?=.*\W)/,
      'Password must contain a number and special character',
    ),
});

export class ResetPasswordDto extends createZodDto(resetPasswordSchema) {}
