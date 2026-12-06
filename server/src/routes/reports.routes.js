import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validation/common.schema.js';
import { createReportSchema } from '../validation/report.schema.js';
import {
  listReports,
  getReport,
  createReport,
  deleteReport,
  runReport,
} from '../services/reports.service.js';

export const reportsRouter = Router();

reportsRouter.use(requireAuth);

reportsRouter.get('/', (req, res) => {
  res.json({ data: listReports(req.user.id) });
});

reportsRouter.post('/', validate(createReportSchema), (req, res) => {
  res.status(201).json({ data: createReport(req.user.id, req.body) });
});

reportsRouter.get('/:id', validate(idParamSchema, 'params'), (req, res) => {
  res.json({ data: getReport(req.user.id, req.params.id) });
});

reportsRouter.get('/:id/run', validate(idParamSchema, 'params'), (req, res) => {
  res.json({ data: runReport(req.user.id, req.params.id) });
});

reportsRouter.delete('/:id', validate(idParamSchema, 'params'), (req, res) => {
  deleteReport(req.user.id, req.params.id);
  res.status(204).end();
});