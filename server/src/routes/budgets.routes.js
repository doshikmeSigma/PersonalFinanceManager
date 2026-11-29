import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validation/common.schema.js';
import {
  createBudgetSchema,
  updateBudgetSchema,
  listBudgetsQuerySchema,
} from '../validation/budget.schema.js';
import {
  listBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from '../services/budgets.service.js';

export const budgetsRouter = Router();

budgetsRouter.use(requireAuth);

budgetsRouter.get('/', validate(listBudgetsQuerySchema, 'query'), (req, res) => {
  res.json({ data: listBudgets(req.user.id, req.query.period) });
});

budgetsRouter.post('/', validate(createBudgetSchema), (req, res) => {
  res.status(201).json({ data: createBudget(req.user.id, req.body) });
});

budgetsRouter.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateBudgetSchema),
  (req, res) => {
    res.json({ data: updateBudget(req.user.id, req.params.id, req.body) });
  }
);

budgetsRouter.delete('/:id', validate(idParamSchema, 'params'), (req, res) => {
  deleteBudget(req.user.id, req.params.id);
  res.status(204).end();
});