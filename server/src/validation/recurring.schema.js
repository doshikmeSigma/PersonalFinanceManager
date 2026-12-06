import { z } from 'zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате YYYY-MM-DD');
const positiveId = z.number().int().positive();
const type = z.enum(['income', 'expense']);
const frequency = z.enum(['daily', 'weekly', 'monthly', 'yearly']);

export const createRecurringSchema = z.object({
  title: z.string().trim().min(1, 'Укажите название').max(80),
  account_id: positiveId,
  category_id: positiveId,
  type,
  amount: positiveId.safe('Сумма слишком велика'),
  frequency,
  next_date: date,
  comment: z.string().trim().max(500).optional(),
});

export const updateRecurringSchema = z
  .object({
    title: z.string().trim().min(1).max(80).optional(),
    account_id: positiveId.optional(),
    category_id: positiveId.optional(),
    type: type.optional(),
    amount: positiveId.safe('Сумма слишком велика').optional(),
    frequency: frequency.optional(),
    next_date: date.optional(),
    comment: z.string().trim().max(500).nullable().optional(),
    active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Нет полей для обновления' });

export const listRecurringQuerySchema = z.object({
  active: z.enum(['true', 'false']).optional(),
});