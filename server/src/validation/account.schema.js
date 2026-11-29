import { z } from 'zod';

const name = z.string().trim().min(1, 'Укажите название').max(40);
const currency = z.enum(['RUB', 'USD', 'EUR']);
const kind = z.enum(['cash', 'card', 'savings']);
const initialBalance = z.number().int('Сумма указывается в минорных единицах');

export const createAccountSchema = z.object({
  name,
  currency: currency.default('RUB'),
  kind: kind.default('card'),
  initial_balance: initialBalance.default(0),
});

export const updateAccountSchema = z
  .object({
    name: name.optional(),
    currency: currency.optional(),
    kind: kind.optional(),
    initial_balance: initialBalance.optional(),
    archived: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Нет полей для обновления' });

export const listAccountsQuerySchema = z.object({
  include_archived: z.enum(['true', 'false']).optional(),
});