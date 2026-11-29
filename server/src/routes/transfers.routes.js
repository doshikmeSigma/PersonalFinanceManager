import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { createTransferSchema } from '../validation/transfer.schema.js';
import { createTransfer } from '../services/transfers.service.js';

export const transfersRouter = Router();

transfersRouter.use(requireAuth);

transfersRouter.post('/', validate(createTransferSchema), (req, res) => {
  res.status(201).json({ data: createTransfer(req.user.id, req.body) });
});