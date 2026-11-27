import { createZodDto } from '@anatine/zod-nestjs';
import { z } from 'zod';

export const testSchema = z.object({
  status: z.string(),
});

export class TestDto extends createZodDto(testSchema) {}
