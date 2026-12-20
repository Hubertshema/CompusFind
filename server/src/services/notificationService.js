const AppError = require('../utils/AppError');
const { Notification } = require('../models');
const { getIO } = require('../config/socket');

const createNotification = async (
  {
    userId,
    type,
    title,
    message,
    referenceType = null,
    referenceId = null,
  },
  { transaction } = {}
) => {
  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    referenceType,
    referenceId,
  }, { transaction });

  const emitNotification = () => {
    const io = getIO();
    if (io) {
      io.to(`user:${userId}`).emit('notification:new', notification);
    }
  };
  if (transaction) {
    transaction.afterCommit(emitNotification);
  } else {
    emitNotification();
  }

  return notification;
};

const listNotifications = async (userId, { page = 1, limit = 20 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const offset = (pageNum - 1) * limitNum;

  const [{ count, rows }, unreadCount] = await Promise.all([
    Notification.findAndCountAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit: limitNum,
      offset,
    }),
    Notification.count({ where: { userId, isRead: false } }),
  ]);

  return {
    notifications: rows,
    unreadCount,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: count,
      totalPages: Math.ceil(count / limitNum) || 1,
    },
  };
};

const markAsRead = async ({ notificationId, userId }) => {
  const notification = await Notification.findOne({
    where: { id: notificationId, userId },
  });

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  if (!notification.isRead) {
    await notification.update({ isRead: true, readAt: new Date() });
  }

  return notification;
};

const markAllAsRead = async (userId) => {
  await Notification.update(
    { isRead: true, readAt: new Date() },
    { where: { userId, isRead: false } }
  );
  return true;
};

module.exports = {
  createNotification,
  listNotifications,
  markAsRead,
  markAllAsRead,
};
