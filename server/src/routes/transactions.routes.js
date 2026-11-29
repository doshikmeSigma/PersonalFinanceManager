import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import {
  listTransactionsQuerySchema,
  createTransactionSchema,
} from '../validation/transaction.schema.js';
import { listTransactions, createTransaction } from '../services/transactions.service.js';

export const transactionsRouter = Router();

transactionsRouter.use(requireAuth);

transactionsRouter.get('/', validate(listTransactionsQuerySchema, 'query'), (req, res) => {
  res.json({ data: listTransactions(req.user.id, req.query) });
});

transactionsRouter.post('/', validate(createTransactionSchema), (req, res) => {
  res.status(201).json({ data: createTransaction(req.user.id, req.body) });
});