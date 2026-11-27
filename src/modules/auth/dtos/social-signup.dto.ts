import { createZodDto } from '@anatine/zod-nestjs';
import { UserTypeEnum } from '@common/types/user/user.enum';
import { z } from 'zod';

export const socialSignUpSchema = z.object({
  userType: z
    .enum([UserTypeEnum.USER, UserTypeEnum.VENDOR])
    .default(UserTypeEnum.USER),
  token: z.string({ message: 'Id token is required' }),
});

export class SocialSignUpDto extends createZodDto(socialSignUpSchema) {}
