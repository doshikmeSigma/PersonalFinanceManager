import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validation/common.schema.js';
import {
  createRecurringSchema,
  updateRecurringSchema,
  listRecurringQuerySchema,
} from '../validation/recurring.schema.js';
import {
  listRecurring,
  createRecurring,
  updateRecurring,
  deleteRecurring,
  applyRecurring,
  applyDue,
} from '../services/recurring.service.js';

export const recurringRouter = Router();

recurringRouter.use(requireAuth);

recurringRouter.get('/', validate(listRecurringQuerySchema, 'query'), (req, res) => {
  res.json({ data: listRecurring(req.user.id, req.query.active === 'true') });
});

recurringRouter.post('/', validate(createRecurringSchema), (req, res) => {
  res.status(201).json({ data: createRecurring(req.user.id, req.body) });
});

recurringRouter.post('/apply-due', (req, res) => {
  res.json({ data: applyDue(req.user.id) });
});

recurringRouter.post('/:id/apply', validate(idParamSchema, 'params'), (req, res) => {
  res.json({ data: applyRecurring(req.user.id, req.params.id) });
});

recurringRouter.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateRecurringSchema),
  (req, res) => {
    res.json({ data: updateRecurring(req.user.id, req.params.id, req.body) });
  }
);

recurringRouter.delete('/:id', validate(idParamSchema, 'params'), (req, res) => {
  deleteRecurring(req.user.id, req.params.id);
  res.status(204).end();
});