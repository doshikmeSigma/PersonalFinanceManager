import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { ApiError } from '../utils/ApiError.js';
import { importQuerySchema } from '../validation/data.schema.js';
import { importCsv } from '../services/data.service.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const importRouter = Router();

importRouter.use(requireAuth);

importRouter.post(
  '/csv',
  validate(importQuerySchema, 'query'),
  upload.single('file'),
  (req, res) => {
    if (!req.file) {
      throw ApiError.badRequest('Файл не передан, ожидается поле file');
    }

    const result = importCsv(req.user.id, req.file.buffer, {
      account_id: req.query.account_id,
      dry_run: req.query.dry_run === 'true',
    });

    res.json({ data: result });
  }
);