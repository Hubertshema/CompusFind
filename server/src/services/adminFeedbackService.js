const { Op, QueryTypes } = require('sequelize');
const { Feedback, User, sequelize } = require('../models');
const AppError = require('../utils/AppError');
const notificationService = require('./notificationService');
const {
  FEEDBACK_CATEGORIES,
  FEEDBACK_STATUSES,
} = require('../validators/feedbackValidator');

const listFeedback = async ({
  category,
  status,
  rating,
  search,
  sort = 'newest',
  page = 1,
  limit = 10,
} = {}) => {
  const where = {};
  if (category) where.category = category;
  if (status) where.status = status;
  if (rating) where.rating = rating;
  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { message: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const { count, rows } = await Feedback.findAndCountAll({
    where,
    include: [{ model: User, as: 'user', attributes: ['id', 'fullName'] }],
    order: [['createdAt', sort === 'oldest' ? 'ASC' : 'DESC']],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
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

const getFeedbackById = async (feedbackId) => {
  const feedback = await Feedback.findByPk(feedbackId, {
    include: [{ model: User, as: 'user', attributes: ['id', 'fullName'] }],
  });
  if (!feedback) {
    throw new AppError('Feedback not found', 404);
  }
  return feedback;
};

const getStatistics = async () => {
  const [
    totalFeedback,
    pendingFeedback,
    underReviewFeedback,
    resolvedFeedback,
    averageRatingValue,
    categoryCounts,
    statusCounts,
    ratingCounts,
    submissionsOverTime,
    commonImprovementSuggestions,
  ] = await Promise.all([
    Feedback.count(),
    Feedback.count({ where: { status: 'PENDING' } }),
    Feedback.count({ where: { status: 'UNDER_REVIEW' } }),
    Feedback.count({ where: { status: 'RESOLVED' } }),
    Feedback.aggregate('rating', 'avg', { where: { rating: { [Op.not]: null } } }),
    Feedback.count({ group: ['category'] }),
    Feedback.count({ group: ['status'] }),
    Feedback.count({ where: { rating: { [Op.not]: null } }, group: ['rating'] }),
    sequelize.query(
      `SELECT TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS date,
              COUNT(*)::integer AS count
       FROM feedbacks
       WHERE created_at >= CURRENT_DATE - INTERVAL '29 days'
         AND created_at < CURRENT_DATE + INTERVAL '1 day'
       GROUP BY DATE_TRUNC('day', created_at)
       ORDER BY DATE_TRUNC('day', created_at)`,
      { type: QueryTypes.SELECT }
    ),
    sequelize.query(
      `SELECT MIN(BTRIM(improvement_suggestion)) AS suggestion,
              COUNT(*)::integer AS count
       FROM feedbacks
       WHERE improvement_suggestion IS NOT NULL
         AND BTRIM(improvement_suggestion) <> ''
       GROUP BY LOWER(BTRIM(improvement_suggestion))
       ORDER BY count DESC
       LIMIT 5`,
      { type: QueryTypes.SELECT }
    ),
  ]);

  const toCountMap = (rows, key) =>
    new Map(rows.map((row) => [row[key], Number(row.count)]));
  const categoryMap = toCountMap(categoryCounts, 'category');
  const statusMap = toCountMap(statusCounts, 'status');
  const ratingMap = toCountMap(ratingCounts, 'rating');
  const averageRating =
    averageRatingValue === null || averageRatingValue === undefined
      ? null
      : Number(averageRatingValue);

  return {
    totalFeedback,
    pendingFeedback,
    underReviewFeedback,
    resolvedFeedback,
    averageRating: averageRating !== null && Number.isFinite(averageRating) ? averageRating : null,
    ratingDistribution: [1, 2, 3, 4, 5].map((rating) => ({
      rating,
      count: ratingMap.get(rating) || 0,
    })),
    feedbackByCategory: FEEDBACK_CATEGORIES.map((category) => ({
      category,
      count: categoryMap.get(category) || 0,
    })),
    statusDistribution: FEEDBACK_STATUSES.map((status) => ({
      status,
      count: statusMap.get(status) || 0,
    })),
    submissionsOverTime,
    commonImprovementSuggestions,
  };
};

const updateFeedbackStatus = async (feedbackId, status) => {
  const feedback = await Feedback.findByPk(feedbackId);
  if (!feedback) {
    throw new AppError('Feedback not found', 404);
  }
  await feedback.update({ status });
  return feedback;
};

const respondToFeedback = async (feedbackId, adminResponse) => {
  return sequelize.transaction(async (transaction) => {
    const feedback = await Feedback.findByPk(feedbackId, { transaction });
    if (!feedback) {
      throw new AppError('Feedback not found', 404);
    }

    await feedback.update({ adminResponse }, { transaction });

    if (feedback.userId) {
      await notificationService.createNotification(
        {
          userId: feedback.userId,
          type: 'FEEDBACK_RESPONSE',
          title: 'An administrator responded to your feedback',
          message: `There is an update for "${feedback.title}".`,
          referenceType: 'FEEDBACK',
          referenceId: feedback.id,
        },
        { transaction }
      );
    }

    return feedback;
  });
};

const deleteFeedback = async (feedbackId) => {
  const deletedCount = await Feedback.destroy({ where: { id: feedbackId } });
  if (deletedCount === 0) {
    throw new AppError('Feedback not found', 404);
  }
};

module.exports = {
  listFeedback,
  getFeedbackById,
  getStatistics,
  updateFeedbackStatus,
  respondToFeedback,
  deleteFeedback,
};
