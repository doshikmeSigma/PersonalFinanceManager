import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { upsertRateSchema } from '../validation/rate.schema.js';
import { ratesRepository } from '../repositories/rates.repository.js';

export const fxRouter = Router();

fxRouter.use(requireAuth);

fxRouter.get('/rates', (req, res) => {
  res.json({ data: ratesRepository.list() });
});

fxRouter.put('/rates', validate(upsertRateSchema), (req, res) => {
  res.json({ data: ratesRepository.upsert(req.body) });
});