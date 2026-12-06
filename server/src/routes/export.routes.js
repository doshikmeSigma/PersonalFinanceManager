import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { exportQuerySchema } from '../validation/data.schema.js';
import { exportCsv } from '../services/data.service.js';

export const exportRouter = Router();

exportRouter.use(requireAuth);

exportRouter.get('/csv', validate(exportQuerySchema, 'query'), (req, res) => {
  const csv = exportCsv(req.user.id, req.query);
  const filename = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
});