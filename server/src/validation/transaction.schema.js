import { z } from 'zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате YYYY-MM-DD');
const positiveId = z.number().int().positive();

export const listTransactionsQuerySchema = z.object({
  from: date.optional(),
  to: date.optional(),
  type: z.enum(['income', 'expense', 'transfer']).optional(),
  category_id: z.coerce.number().int().positive().optional(),
  account_id: z.coerce.number().int().positive().optional(),
  q: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const createTransactionSchema = z.object({
  date,
  type: z.enum(['income', 'expense']),
  amount: positiveId.safe('Сумма слишком велика'),
  account_id: positiveId,
  category_id: positiveId,
  title: z.string().trim().max(80).default(''),
  comment: z.string().trim().max(500).optional(),
});

export const updateTransactionSchema = z
  .object({
    date: date.optional(),
    type: z.enum(['income', 'expense']).optional(),
    amount: positiveId.safe('Сумма слишком велика').optional(),
    account_id: positiveId.optional(),
    category_id: positiveId.optional(),
    title: z.string().trim().max(80).optional(),
    comment: z.string().trim().max(500).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Нет полей для обновления' });