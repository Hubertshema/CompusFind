const asyncHandler = require('../utils/asyncHandler');
const adminFeedbackService = require('../services/adminFeedbackService');

const listFeedback = asyncHandler(async (req, res) => {
  const data = await adminFeedbackService.listFeedback(req.query);
  res.status(200).json({ success: true, data });
});

const getStatistics = asyncHandler(async (_req, res) => {
  const statistics = await adminFeedbackService.getStatistics();
  res.status(200).json({ success: true, data: { statistics } });
});

const getFeedbackById = asyncHandler(async (req, res) => {
  const feedback = await adminFeedbackService.getFeedbackById(req.params.id);
  res.status(200).json({ success: true, data: { feedback } });
});

const updateFeedbackStatus = asyncHandler(async (req, res) => {
  const feedback = await adminFeedbackService.updateFeedbackStatus(
    req.params.id,
    req.body.status
  );
  res.status(200).json({
    success: true,
    message: 'Feedback status updated',
    data: { feedback },
  });
});

const respondToFeedback = asyncHandler(async (req, res) => {
  const feedback = await adminFeedbackService.respondToFeedback(
    req.params.id,
    req.body.adminResponse
  );
  res.status(200).json({
    success: true,
    message: 'Response saved',
    data: { feedback },
  });
});

const deleteFeedback = asyncHandler(async (req, res) => {
  await adminFeedbackService.deleteFeedback(req.params.id);
  res.status(200).json({ success: true, message: 'Feedback deleted' });
});

module.exports = {
  listFeedback,
  getStatistics,
  getFeedbackById,
  updateFeedbackStatus,
  respondToFeedback,
  deleteFeedback,
};
