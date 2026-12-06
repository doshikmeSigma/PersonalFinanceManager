import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { summaryQuerySchema } from '../validation/stats.schema.js';
import { getSummary, getForecast } from '../services/stats.service.js';

export const statsRouter = Router();

statsRouter.use(requireAuth);

statsRouter.get('/summary', validate(summaryQuerySchema, 'query'), (req, res) => {
  res.json({ data: getSummary(req.user.id, req.query) });
});

statsRouter.get('/forecast', (req, res) => {
  res.json({ data: getForecast(req.user.id) });
});