const { z } = require('zod');

const ITEM_TYPES = ['LOST', 'FOUND'];
const ITEM_STATUSES = ['OPEN', 'CLAIMED', 'RECOVERED', 'RETURNED', 'CLOSED'];

const createItemSchema = z.object({
  type: z.enum(ITEM_TYPES, { message: 'Type must be LOST or FOUND' }),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(150),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  categoryId: z.string().uuid('Valid category ID is required'),
  campusId: z.string().uuid('Valid campus ID is required').optional(),
  location: z.string().trim().min(2, 'Location is required').max(200),
  itemDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
});

const updateItemSchema = z.object({
  type: z.enum(ITEM_TYPES).optional(),
  title: z.string().trim().min(3).max(150).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  categoryId: z.string().uuid().optional(),
  location: z.string().trim().min(2).max(200).optional(),
  itemDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(ITEM_STATUSES).optional(),
  removeImageIds: z
    .union([z.array(z.string().uuid()), z.string()])
    .optional()
    .transform((val) => {
      if (!val) return [];
      if (Array.isArray(val)) return val;
      try {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }),
});

const updateStatusSchema = z.object({
  status: z.enum(ITEM_STATUSES, { message: 'Invalid item status' }),
});

const itemIdParamSchema = z.object({
  id: z.string().uuid('Valid item ID is required'),
});

const listItemsQuerySchema = z.object({
  search: z.string().trim().max(150).optional(),
  type: z.enum(ITEM_TYPES).optional(),
  status: z.enum(ITEM_STATUSES).optional(),
  categoryId: z.string().uuid().optional(),
  campusId: z.string().uuid().optional(),
  location: z.string().trim().max(200).optional(),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

module.exports = {
  ITEM_TYPES,
  ITEM_STATUSES,
  createItemSchema,
  updateItemSchema,
  updateStatusSchema,
  itemIdParamSchema,
  listItemsQuerySchema,
};
