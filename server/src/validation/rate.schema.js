import { z } from 'zod';

const currency = z.enum(['RUB', 'USD', 'EUR']);

export const upsertRateSchema = z
  .object({
    base: currency,
    quote: currency,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате YYYY-MM-DD'),
    rate: z.number().positive('Курс должен быть больше нуля'),
  })
  .refine((data) => data.base !== data.quote, { message: 'Валюты должны различаться' });