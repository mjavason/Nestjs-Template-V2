import { createZodDto } from '@anatine/zod-nestjs';
import { UserTypeEnum } from '@common/types/user/user.enum';
import { z } from 'zod';

export const confirmEmailSchema = z.object({
  userType: z
    .enum([UserTypeEnum.USER, UserTypeEnum.VENDOR])
    .default(UserTypeEnum.USER),
  email: z
    .string({ message: 'Email is required' })
    .email({ message: 'Invalid email format' }),
  token: z
    .string({ message: 'Token is required' })
    .length(5, { message: 'Token must be exactly 5 digits' })
    .regex(/^\d{5}$/, { message: 'Token must be a 5-digit number' }),
});

export class ConfirmEmailDto extends createZodDto(confirmEmailSchema) {}
