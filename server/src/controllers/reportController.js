const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { Report } = require('../models');

const createReportSchema = z.object({
  targetType: z.enum(['ITEM', 'USER', 'MESSAGE']),
  targetId: z.string().uuid('Valid target ID is required'),
  reason: z.string().trim().min(3, 'Reason is required').max(150),
  details: z.string().trim().max(1500).optional(),
});

const createReport = asyncHandler(async (req, res) => {
  const parsed = createReportSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      'Validation failed',
      400,
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }

  const report = await Report.create({
    reporterId: req.user.id,
    campusId: req.user.campusId,
    targetType: parsed.data.targetType,
    targetId: parsed.data.targetId,
    reason: parsed.data.reason,
    details: parsed.data.details || null,
    status: 'PENDING',
  });

  res.status(201).json({
    success: true,
    message: 'Report submitted for administrator review',
    data: { report },
  });
});

module.exports = {
  createReport,
};
