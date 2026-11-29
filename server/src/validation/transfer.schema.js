import { z } from 'zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате YYYY-MM-DD');
const positiveId = z.number().int().positive();

export const createTransferSchema = z.object({
  date,
  account_id: positiveId,
  target_account_id: positiveId,
  amount: positiveId.safe('Сумма слишком велика'),
  title: z.string().trim().max(80).default('Перевод'),
  comment: z.string().trim().max(500).optional(),
});