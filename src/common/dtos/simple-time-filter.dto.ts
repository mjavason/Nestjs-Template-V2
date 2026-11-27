import { createZodDto } from '@anatine/zod-nestjs';
import { TimeFilterEnum } from '@common/types/time-filter.enum';
import { z } from 'zod';

export const simpleTimeFilterSchema = z.object({
  filter: z.nativeEnum(TimeFilterEnum).default(TimeFilterEnum.MONTH),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

export class SimpleTimeFilterDto extends createZodDto(simpleTimeFilterSchema) {}
