import { createZodDto } from '@anatine/zod-nestjs';
import { UserTypeEnum } from '@common/types/user/user.enum';
import { z } from 'zod';

export const requestPhoneNumberVerificationSchema = z.object({
  userType: z
    .enum([UserTypeEnum.USER, UserTypeEnum.VENDOR])
    .default(UserTypeEnum.USER),
  phone: z.string({ message: 'Phone number is required' }),
});

export class RequestPhoneNumberVerificationDto extends createZodDto(
  requestPhoneNumberVerificationSchema,
) {}
