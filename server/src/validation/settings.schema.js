import { z } from 'zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате YYYY-MM-DD');
const positiveId = z.number().int().positive();

export const filtersSchema = z.object({
  from: date.optional(),
  to: date.optional(),
  type: z.enum(['income', 'expense', 'transfer']).optional(),
  category_id: positiveId.optional(),
  account_id: positiveId.optional(),
  q: z.string().trim().max(100).optional(),
});

export const updateSettingsSchema = z
  .object({
    base_currency: z.enum(['RUB', 'USD', 'EUR']).optional(),
    theme: z.enum(['light', 'dark']).optional(),
    filters: filtersSchema.nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Нет полей для обновления' });