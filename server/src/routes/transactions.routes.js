import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { listTransactionsQuerySchema } from '../validation/transaction.schema.js';
import { listTransactions } from '../services/transactions.service.js';

export const transactionsRouter = Router();

transactionsRouter.use(requireAuth);

transactionsRouter.get('/', validate(listTransactionsQuerySchema, 'query'), (req, res) => {
  res.json({ data: listTransactions(req.user.id, req.query) });
});