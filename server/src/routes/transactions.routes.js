import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validation/common.schema.js';
import {
  listTransactionsQuerySchema,
  createTransactionSchema,
  updateTransactionSchema,
} from '../validation/transaction.schema.js';
import {
  listTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../services/transactions.service.js';

export const transactionsRouter = Router();

transactionsRouter.use(requireAuth);

transactionsRouter.get('/', validate(listTransactionsQuerySchema, 'query'), (req, res) => {
  res.json({ data: listTransactions(req.user.id, req.query) });
});

transactionsRouter.post('/', validate(createTransactionSchema), (req, res) => {
  res.status(201).json({ data: createTransaction(req.user.id, req.body) });
});

transactionsRouter.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateTransactionSchema),
  (req, res) => {
    res.json({ data: updateTransaction(req.user.id, req.params.id, req.body) });
  }
);

transactionsRouter.delete('/:id', validate(idParamSchema, 'params'), (req, res) => {
  deleteTransaction(req.user.id, req.params.id);
  res.status(204).end();
});