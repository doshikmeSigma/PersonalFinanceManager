import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { updateSettingsSchema } from '../validation/settings.schema.js';
import { getSettings, updateSettings } from '../services/settings.service.js';

export const settingsRouter = Router();

settingsRouter.use(requireAuth);

settingsRouter.get('/', (req, res) => {
  res.json({ data: getSettings(req.user.id) });
});

settingsRouter.patch('/', validate(updateSettingsSchema), (req, res) => {
  res.json({ data: updateSettings(req.user.id, req.body) });
});