jest.mock('../src/models', () => ({
  Feedback: {
    create: jest.fn(),
    findAndCountAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  },
}));

const { Feedback } = require('../src/models');
const feedbackService = require('../src/services/feedbackService');
const {
  createFeedbackSchema,
  updateFeedbackSchema,
  adminListFeedbackQuerySchema,
} = require('../src/validators/feedbackValidator');

describe('Feedback validation', () => {
  const validSubmission = {
    category: 'GENERAL_FEEDBACK',
    rating: 5,
    title: 'Search needs improvement',
    message: 'Search filters should include the report location.',
  };

  it('accepts valid submissions and ignores client-supplied ownership and status', () => {
    const result = createFeedbackSchema.safeParse({
      ...validSubmission,
      userId: '00000000-0000-4000-8000-000000000001',
      status: 'RESOLVED',
      adminResponse: 'Not authorized',
    });

    expect(result.success).toBe(true);
    expect(result.data).not.toHaveProperty('userId');
    expect(result.data).not.toHaveProperty('status');
    expect(result.data).not.toHaveProperty('adminResponse');
  });

  it('rejects empty messages and ratings outside the supported range', () => {
    expect(
      createFeedbackSchema.safeParse({ ...validSubmission, message: '   ' }).success
    ).toBe(false);
    expect(createFeedbackSchema.safeParse({ ...validSubmission, rating: 6 }).success).toBe(
      false
    );
  });

  it('requires an allowed filter and coerces admin pagination and rating inputs', () => {
    const result = adminListFeedbackQuerySchema.safeParse({
      page: '2',
      limit: '25',
      rating: '4',
      sort: 'oldest',
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ page: 2, limit: 25, rating: 4, sort: 'oldest' });
  });

  it('rejects empty updates and attempts to update admin-owned fields', () => {
    expect(updateFeedbackSchema.safeParse({}).success).toBe(false);
    expect(updateFeedbackSchema.safeParse({ status: 'RESOLVED' }).success).toBe(false);
  });
});

describe('Feedback ownership and pending-only updates', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('stores the authenticated owner and never accepts ownership from the payload', async () => {
    const payload = {
      userId: 'attacker-selected-id',
      category: 'BUG_REPORT',
      rating: null,
      title: 'Issue submitting an item',
      message: 'The submit button did not respond on mobile.',
    };
    Feedback.create.mockResolvedValue({ id: 'feedback-id' });

    await feedbackService.createFeedback('verified-user-id', payload);

    expect(Feedback.create).toHaveBeenCalledWith({
      ...payload,
      improvementSuggestion: null,
      userId: 'verified-user-id',
    });
  });

  it('scopes detail reads to the authenticated user and returns not found to outsiders', async () => {
    Feedback.findOne.mockResolvedValue(null);

    await expect(
      feedbackService.getMyFeedback('private-feedback-id', 'another-user-id')
    ).rejects.toMatchObject({ statusCode: 404 });

    expect(Feedback.findOne).toHaveBeenCalledWith({
      where: { id: 'private-feedback-id', userId: 'another-user-id' },
    });
  });

  it('only updates pending feedback belonging to the authenticated user', async () => {
    const updatedFeedback = { id: 'feedback-id', title: 'Updated title' };
    Feedback.update.mockResolvedValue([1, [updatedFeedback]]);

    await expect(
      feedbackService.updateMyFeedback('feedback-id', 'owner-id', { title: 'Updated title' })
    ).resolves.toBe(updatedFeedback);

    expect(Feedback.update).toHaveBeenCalledWith(
      { title: 'Updated title' },
      {
        where: { id: 'feedback-id', userId: 'owner-id', status: 'PENDING' },
        returning: true,
      }
    );
  });

  it('rejects edits after an admin has moved feedback out of pending', async () => {
    Feedback.update.mockResolvedValue([0, []]);
    Feedback.findOne.mockResolvedValue({ id: 'feedback-id', status: 'UNDER_REVIEW' });

    await expect(
      feedbackService.updateMyFeedback('feedback-id', 'owner-id', { title: 'Changed title' })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('only deletes pending feedback belonging to the authenticated user', async () => {
    Feedback.destroy.mockResolvedValue(0);
    Feedback.findOne.mockResolvedValue(null);

    await expect(
      feedbackService.deleteMyFeedback('someone-elses-id', 'owner-id')
    ).rejects.toMatchObject({ statusCode: 404 });

    expect(Feedback.destroy).toHaveBeenCalledWith({
      where: { id: 'someone-elses-id', userId: 'owner-id', status: 'PENDING' },
    });
  });
});
