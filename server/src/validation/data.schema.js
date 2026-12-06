import { z } from 'zod';
import { listTransactionsQuerySchema } from './transaction.schema.js';

export const importQuerySchema = z.object({
  account_id: z.coerce.number().int().positive().optional(),
  dry_run: z.enum(['true', 'false']).optional(),
});

export const exportQuerySchema = listTransactionsQuerySchema.omit({ page: true, limit: true });

export const csvRowSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'дата в формате YYYY-MM-DD'),
  type: z.enum(['income', 'expense'], { message: 'тип должен быть income или expense' }),
  amount: z.string().min(1, 'не указана сумма'),
  currency: z.enum(['RUB', 'USD', 'EUR']).optional(),
  category: z.string().min(1, 'не указана категория'),
  account: z.string().optional(),
  title: z.string().optional(),
  comment: z.string().optional(),
});