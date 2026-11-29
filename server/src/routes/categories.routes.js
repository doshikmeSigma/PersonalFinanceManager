import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validation/common.schema.js';
import {
  createCategorySchema,
  updateCategorySchema,
  listCategoriesQuerySchema,
} from '../validation/category.schema.js';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../services/categories.service.js';

export const categoriesRouter = Router();

categoriesRouter.use(requireAuth);

categoriesRouter.get('/', validate(listCategoriesQuerySchema, 'query'), (req, res) => {
  res.json({ data: listCategories(req.user.id, req.query.type) });
});

categoriesRouter.post('/', validate(createCategorySchema), (req, res) => {
  res.status(201).json({ data: createCategory(req.user.id, req.body) });
});

categoriesRouter.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateCategorySchema),
  (req, res) => {
    res.json({ data: updateCategory(req.user.id, req.params.id, req.body) });
  }
);

categoriesRouter.delete('/:id', validate(idParamSchema, 'params'), (req, res) => {
  deleteCategory(req.user.id, req.params.id);
  res.status(204).end();
});