import { z } from 'zod';

const period = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Период в формате YYYY-MM');
const positiveId = z.number().int().positive();
const currency = z.enum(['RUB', 'USD', 'EUR']);

export const createBudgetSchema = z.object({
  category_id: positiveId.nullable().default(null),
  period,
  limit_amount: positiveId.safe('Сумма слишком велика'),
  currency: currency.optional(),
});

export const updateBudgetSchema = z
  .object({
    limit_amount: positiveId.safe('Сумма слишком велика').optional(),
    currency: currency.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Нет полей для обновления' });

export const listBudgetsQuerySchema = z.object({
  period: period.optional(),
});