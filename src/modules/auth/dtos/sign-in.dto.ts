import { createZodDto } from '@anatine/zod-nestjs';
import { UserTypeEnum } from '@common/types/user/user.type';
import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const loginSchema = z.object({
  userType: z
    .enum([UserTypeEnum.USER, UserTypeEnum.VENDOR])
    .default(UserTypeEnum.USER),
  email: z
    .string({ message: 'Email is required' })
    .email({ message: 'Invalid email format' }),
  password: z
    .string({ message: 'Password is required' })
    .min(3, { message: 'Password must not be empty' }),
});

export class LoginDto extends createZodDto(loginSchema) {
  @ApiProperty({
    example: 'testerzero@gmail.com',
  })
  email: string;

  @ApiProperty({
    example: 'Strong@password123',
  })
  password: string;
}
