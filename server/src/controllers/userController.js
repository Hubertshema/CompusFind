const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { User, Campus } = require('../models');

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  studentIdNumber: z.string().trim().max(50).nullable().optional(),
});

const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      'Validation failed',
      400,
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }

  const user = await User.findByPk(req.user.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  await user.update(parsed.data);

  const updated = await User.findByPk(user.id, {
    attributes: { exclude: ['passwordHash'] },
    include: [{ model: Campus, as: 'campus', attributes: ['id', 'name', 'code'] }],
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: updated },
  });
});

module.exports = {
  getProfile,
  updateProfile,
};
