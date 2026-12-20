jest.mock('../src/models', () => ({
  Feedback: {
    count: jest.fn(),
    aggregate: jest.fn(),
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    destroy: jest.fn(),
  },
  User: {},
  sequelize: {
    query: jest.fn(),
    transaction: jest.fn(),
  },
}));

jest.mock('../src/services/notificationService', () => ({
  createNotification: jest.fn(),
}));

const { Feedback, sequelize } = require('../src/models');
const notificationService = require('../src/services/notificationService');
const adminFeedbackService = require('../src/services/adminFeedbackService');

describe('Admin feedback management', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('filters feedback and includes only a user name, never an email', async () => {
    Feedback.findAndCountAll.mockResolvedValue({ count: 0, rows: [] });

    await adminFeedbackService.listFeedback({
      category: 'BUG_REPORT',
      status: 'PENDING',
      rating: 2,
      search: 'broken search',
      sort: 'oldest',
      page: 2,
      limit: 5,
    });

    const [query] = Feedback.findAndCountAll.mock.calls[0];
    expect(query.where).toMatchObject({
      category: 'BUG_REPORT',
      status: 'PENDING',
      rating: 2,
    });
    expect(query.limit).toBe(5);
    expect(query.offset).toBe(5);
    expect(query.order).toEqual([['createdAt', 'ASC']]);
    expect(query.include[0].attributes).toEqual(['id', 'fullName']);
  });

  it('persists an admin response and creates an owner-only feedback notification atomically', async () => {
    const transaction = {};
    const feedback = {
      id: 'feedback-id',
      userId: 'owner-id',
      title: 'Search feedback',
      update: jest.fn().mockResolvedValue(undefined),
    };
    sequelize.transaction.mockImplementation((callback) => callback(transaction));
    Feedback.findByPk.mockResolvedValue(feedback);
    notificationService.createNotification.mockResolvedValue({});

    await adminFeedbackService.respondToFeedback('feedback-id', 'We are reviewing this request.');

    expect(feedback.update).toHaveBeenCalledWith(
      { adminResponse: 'We are reviewing this request.' },
      { transaction }
    );
    expect(notificationService.createNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'owner-id',
        type: 'FEEDBACK_RESPONSE',
        referenceType: 'FEEDBACK',
        referenceId: 'feedback-id',
      }),
      { transaction }
    );
  });

  it('does not send a notification for anonymous feedback responses', async () => {
    const transaction = {};
    const feedback = {
      id: 'anonymous-feedback',
      userId: null,
      title: 'Suggestion',
      update: jest.fn().mockResolvedValue(undefined),
    };
    sequelize.transaction.mockImplementation((callback) => callback(transaction));
    Feedback.findByPk.mockResolvedValue(feedback);

    await adminFeedbackService.respondToFeedback('anonymous-feedback', 'Thank you.');

    expect(notificationService.createNotification).not.toHaveBeenCalled();
  });

  it('returns real database counts and leaves the average rating empty without ratings', async () => {
    Feedback.count.mockImplementation((options = {}) => {
      if (options.group?.[0] === 'category') {
        return [{ category: 'BUG_REPORT', count: 2 }];
      }
      if (options.group?.[0] === 'status') {
        return [{ status: 'PENDING', count: 2 }];
      }
      if (options.group?.[0] === 'rating') return [];
      if (options.where?.status === 'PENDING') return 2;
      if (options.where?.status === 'UNDER_REVIEW') return 0;
      if (options.where?.status === 'RESOLVED') return 0;
      return 2;
    });
    Feedback.aggregate.mockResolvedValue(null);
    sequelize.query
      .mockResolvedValueOnce([{ date: '2026-12-20', count: 2 }])
      .mockResolvedValueOnce([{ suggestion: 'Improve search', count: 2 }]);

    const statistics = await adminFeedbackService.getStatistics();

    expect(statistics.totalFeedback).toBe(2);
    expect(statistics.averageRating).toBeNull();
    expect(statistics.feedbackByCategory.find((row) => row.category === 'BUG_REPORT').count).toBe(
      2
    );
    expect(statistics.ratingDistribution).toEqual([
      { rating: 1, count: 0 },
      { rating: 2, count: 0 },
      { rating: 3, count: 0 },
      { rating: 4, count: 0 },
      { rating: 5, count: 0 },
    ]);
    expect(statistics.submissionsOverTime).toEqual([{ date: '2026-12-20', count: 2 }]);
    expect(statistics.commonImprovementSuggestions).toEqual([
      { suggestion: 'Improve search', count: 2 },
    ]);
  });
});
