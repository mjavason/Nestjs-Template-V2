import { createZodDto } from '@anatine/zod-nestjs';
import { UserTypeEnum } from '@common/types/user/user.type';
import { z } from 'zod';

export const forgotPasswordSchema = z.object({
  userType: z
    .enum([UserTypeEnum.USER, UserTypeEnum.VENDOR])
    .default(UserTypeEnum.USER),
  email: z
    .string({ message: 'Email is required' })
    .email({ message: 'Invalid email format' }),
});

export class ForgotPasswordDto extends createZodDto(forgotPasswordSchema) {}
