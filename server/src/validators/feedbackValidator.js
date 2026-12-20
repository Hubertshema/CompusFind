const { z } = require('zod');

const FEEDBACK_CATEGORIES = [
  'GENERAL_FEEDBACK',
  'SYSTEM_IMPROVEMENT',
  'BUG_REPORT',
  'FEATURE_REQUEST',
  'USER_EXPERIENCE',
  'PERFORMANCE_ISSUE',
  'SECURITY_CONCERN',
  'OTHER',
];

const FEEDBACK_STATUSES = [
  'PENDING',
  'UNDER_REVIEW',
  'IN_PROGRESS',
  'RESOLVED',
  'REJECTED',
];

const optionalSuggestion = z
  .string()
  .trim()
  .max(3000, 'Improvement suggestions must be at most 3000 characters')
  .optional()
  .transform((value) => (value === undefined ? undefined : value || null));

const createFeedbackSchema = z.object({
  category: z.enum(FEEDBACK_CATEGORIES),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  message: z.string().trim().min(10, 'Feedback must be at least 10 characters').max(5000),
  improvementSuggestion: optionalSuggestion,
  contactPermission: z.boolean().default(false),
});

const updateFeedbackSchema = z
  .object({
    category: z.enum(FEEDBACK_CATEGORIES).optional(),
    rating: z.number().int().min(1).max(5).nullable().optional(),
    title: z.string().trim().min(3).max(160).optional(),
    message: z.string().trim().min(10).max(5000).optional(),
    improvementSuggestion: optionalSuggestion,
    contactPermission: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one feedback field must be provided',
  });

const feedbackIdParamSchema = z.object({
  id: z.string().uuid('Valid feedback ID is required'),
});

const listFeedbackQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const adminListFeedbackQuerySchema = listFeedbackQuerySchema.extend({
  category: z.enum(FEEDBACK_CATEGORIES).optional(),
  status: z.enum(FEEDBACK_STATUSES).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  search: z.string().trim().max(150).optional(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
});

const updateFeedbackStatusSchema = z.object({
  status: z.enum(FEEDBACK_STATUSES),
});

const updateFeedbackResponseSchema = z.object({
  adminResponse: z
    .string()
    .trim()
    .min(1, 'Response cannot be empty')
    .max(2000, 'Response must be at most 2000 characters'),
});

module.exports = {
  FEEDBACK_CATEGORIES,
  FEEDBACK_STATUSES,
  createFeedbackSchema,
  updateFeedbackSchema,
  feedbackIdParamSchema,
  listFeedbackQuerySchema,
  adminListFeedbackQuerySchema,
  updateFeedbackStatusSchema,
  updateFeedbackResponseSchema,
};
