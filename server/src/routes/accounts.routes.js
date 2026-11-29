import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validation/common.schema.js';
import {
  createAccountSchema,
  updateAccountSchema,
  listAccountsQuerySchema,
} from '../validation/account.schema.js';
import {
  listAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
} from '../services/accounts.service.js';

export const accountsRouter = Router();

accountsRouter.use(requireAuth);

accountsRouter.get('/', validate(listAccountsQuerySchema, 'query'), (req, res) => {
  res.json({ data: listAccounts(req.user.id, req.query.include_archived === 'true') });
});

accountsRouter.post('/', validate(createAccountSchema), (req, res) => {
  res.status(201).json({ data: createAccount(req.user.id, req.body) });
});

accountsRouter.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateAccountSchema),
  (req, res) => {
    res.json({ data: updateAccount(req.user.id, req.params.id, req.body) });
  }
);

accountsRouter.delete('/:id', validate(idParamSchema, 'params'), (req, res) => {
  deleteAccount(req.user.id, req.params.id);
  res.status(204).end();
});