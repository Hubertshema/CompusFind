const asyncHandler = require('../utils/asyncHandler');
const feedbackService = require('../services/feedbackService');

const createFeedback = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.createFeedback(req.user?.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Feedback submitted successfully',
    data: { feedback },
  });
});

const listMyFeedback = asyncHandler(async (req, res) => {
  const data = await feedbackService.listMyFeedback(req.user.id, req.query);
  res.status(200).json({ success: true, data });
});

const getMyFeedback = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.getMyFeedback(req.params.id, req.user.id);
  res.status(200).json({ success: true, data: { feedback } });
});

const updateMyFeedback = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.updateMyFeedback(
    req.params.id,
    req.user.id,
    req.body
  );
  res.status(200).json({
    success: true,
    message: 'Feedback updated successfully',
    data: { feedback },
  });
});

const deleteMyFeedback = asyncHandler(async (req, res) => {
  await feedbackService.deleteMyFeedback(req.params.id, req.user.id);
  res.status(200).json({ success: true, message: 'Feedback deleted successfully' });
});

module.exports = {
  createFeedback,
  listMyFeedback,
  getMyFeedback,
  updateMyFeedback,
  deleteMyFeedback,
};
