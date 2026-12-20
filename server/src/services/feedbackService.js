const { Feedback } = require('../models');
const AppError = require('../utils/AppError');

const listMyFeedback = async (userId, { page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;
  const { count, rows } = await Feedback.findAndCountAll({
    where: { userId },
    attributes: [
      'id',
      'category',
      'rating',
      'title',
      'status',
      'adminResponse',
      'createdAt',
      'updatedAt',
    ],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  return {
    feedback: rows,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit) || 1,
    },
  };
};

const getMyFeedback = async (feedbackId, userId) => {
  const feedback = await Feedback.findOne({ where: { id: feedbackId, userId } });
  if (!feedback) {
    throw new AppError('Feedback not found', 404);
  }
  return feedback;
};

const createFeedback = (userId, payload) =>
  Feedback.create({
    ...payload,
    improvementSuggestion: payload.improvementSuggestion ?? null,
    userId: userId || null,
  });

const updateMyFeedback = async (feedbackId, userId, payload) => {
  const [updatedCount, updatedRows] = await Feedback.update(payload, {
    where: { id: feedbackId, userId, status: 'PENDING' },
    returning: true,
  });

  if (updatedCount > 0) {
    return updatedRows[0];
  }

  const existingFeedback = await Feedback.findOne({
    where: { id: feedbackId, userId },
    attributes: ['id', 'status'],
  });
  if (!existingFeedback) {
    throw new AppError('Feedback not found', 404);
  }
  throw new AppError('Feedback can only be edited while it is pending', 409);
};

const deleteMyFeedback = async (feedbackId, userId) => {
  const deletedCount = await Feedback.destroy({
    where: { id: feedbackId, userId, status: 'PENDING' },
  });

  if (deletedCount > 0) {
    return true;
  }

  const existingFeedback = await Feedback.findOne({
    where: { id: feedbackId, userId },
    attributes: ['id', 'status'],
  });
  if (!existingFeedback) {
    throw new AppError('Feedback not found', 404);
  }
  throw new AppError('Feedback can only be deleted while it is pending', 409);
};

module.exports = {
  listMyFeedback,
  getMyFeedback,
  createFeedback,
  updateMyFeedback,
  deleteMyFeedback,
};
