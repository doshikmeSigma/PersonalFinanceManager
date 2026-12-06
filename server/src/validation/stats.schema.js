import { z } from 'zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате YYYY-MM-DD');

export const summaryQuerySchema = z
  .object({
    from: date.optional(),
    to: date.optional(),
    group_by: z.enum(['day', 'month']).default('day'),
  })
  .refine((data) => !data.from || !data.to || data.from <= data.to, {
    message: 'Начало периода не может быть позже конца',
  });   