import { createZodDto } from '@anatine/zod-nestjs';
import { isValidObjectId } from 'mongoose';
import { z } from 'zod';

export const objectIdSchema = z.string().refine((val) => isValidObjectId(val), {
  message: 'Invalid id',
});

export const objectIdArraySchema = z
  .array(objectIdSchema)
  .refine((val) => val.length > 0, {
    message: 'Array must contain at least one id',
  });

export const objectIdParamSchema = z.object({
  id: objectIdSchema,
});

export const objectIdArrayBodySchema = z.object({
  ids: objectIdArraySchema,
});

export type ObjectIdParamType = z.infer<typeof objectIdParamSchema>;
export class ObjectIdParamDto extends createZodDto(objectIdParamSchema) {}
export class ObjectIdArrayBodyDto extends createZodDto(
  objectIdArrayBodySchema,
) {}
