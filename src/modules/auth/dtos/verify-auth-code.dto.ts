import { createZodDto } from '@anatine/zod-nestjs';
import { UserTypeEnum } from '@common/types/user/user.type';
import { z } from 'zod';
import { TokenTypeEnum } from '../types/token.type';

export const verifyCodeSchema = z.object({
  email: z.string().email(),
  code: z.string(),
  tokenType: z.nativeEnum(TokenTypeEnum),
  userType: z.nativeEnum(UserTypeEnum),
});

export class VerifyCodeDto extends createZodDto(verifyCodeSchema) {}
