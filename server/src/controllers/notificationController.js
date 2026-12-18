const asyncHandler = require('../utils/asyncHandler');
const notificationService = require('../services/notificationService');

const listNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.listNotifications(req.user.id, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead({
    notificationId: req.params.id,
    userId: req.user.id,
  });

  res.status(200).json({
    success: true,
    data: { notification },
  });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user.id);
  res.status(200).json({
    success: true,
    message: 'All notifications marked as read',
  });
});

module.exports = {
  listNotifications,
  markAsRead,
  markAllAsRead,
};
