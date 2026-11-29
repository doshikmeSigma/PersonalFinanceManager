import { z } from 'zod';

const name = z.string().trim().min(1, 'Укажите название').max(40);
const type = z.enum(['income', 'expense']);
const color = z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Цвет в формате #RRGGBB');
const icon = z.string().trim().max(32);

export const createCategorySchema = z.object({
  name,
  type,
  color: color.default('#6b7280'),
  icon: icon.optional(),
});

export const updateCategorySchema = z
  .object({
    name: name.optional(),
    type: type.optional(),
    color: color.optional(),
    icon: icon.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Нет полей для обновления' });

export const listCategoriesQuerySchema = z.object({
  type: type.optional(),
});