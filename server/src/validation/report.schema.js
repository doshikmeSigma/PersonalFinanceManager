import { z } from 'zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате YYYY-MM-DD');

export const reportParamsSchema = z
  .object({
    from: date,
    to: date,
    group_by: z.enum(['day', 'month']).default('day'),
  })
  .refine((data) => data.from <= data.to, { message: 'Начало периода не может быть позже конца' });

export const createReportSchema = z.object({
  name: z.string().trim().min(1, 'Укажите название').max(60),
  params: reportParamsSchema,
});