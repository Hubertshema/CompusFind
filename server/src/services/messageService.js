const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const {
  sequelize,
  Conversation,
  ConversationParticipant,
  Message,
  User,
  Item,
} = require('../models');
const { getIO } = require('../config/socket');
const notificationService = require('./notificationService');

const ensureParticipant = async (conversationId, userId) => {
  const participant = await ConversationParticipant.findOne({
    where: { conversationId, userId },
  });

  if (!participant) {
    throw new AppError('You do not have access to this conversation', 403);
  }

  return participant;
};

const startOrGetConversation = async ({ currentUser, recipientId, itemId = null }) => {
  if (!recipientId) {
    throw new AppError('Recipient user ID is required', 400);
  }
  if (recipientId === currentUser.id) {
    throw new AppError('You cannot start a conversation with yourself', 400);
  }

  const recipient = await User.findByPk(recipientId, {
    attributes: ['id', 'fullName', 'avatarUrl', 'status', 'campusId'],
  });
  if (!recipient || recipient.status !== 'ACTIVE') {
    throw new AppError('Recipient user not found', 404);
  }

  let campusId = currentUser.campusId;
  if (itemId) {
    const item = await Item.findByPk(itemId, { attributes: ['id', 'campusId'] });
    if (!item) {
      throw new AppError('Referenced item not found', 404);
    }
    campusId = item.campusId;
  }

  // Check if a conversation already exists between these two users (optionally for the same item)
  const myMemberships = await ConversationParticipant.findAll({
    where: { userId: currentUser.id },
    attributes: ['conversationId'],
  });
  const myConvIds = myMemberships.map((m) => m.conversationId);

  if (myConvIds.length > 0) {
    const shared = await ConversationParticipant.findAll({
      where: {
        conversationId: { [Op.in]: myConvIds },
        userId: recipientId,
      },
      attributes: ['conversationId'],
    });

    if (shared.length > 0) {
      const existingConv = await Conversation.findOne({
        where: {
          id: { [Op.in]: shared.map((s) => s.conversationId) },
          itemId: itemId || null,
        },
      });
      if (existingConv) {
        return getConversationSummary(existingConv.id, currentUser.id);
      }
    }
  }

  const conversationId = await sequelize.transaction(async (transaction) => {
    const conversation = await Conversation.create(
      {
        itemId: itemId || null,
        campusId,
        lastMessageAt: new Date(),
      },
      { transaction }
    );

    await ConversationParticipant.bulkCreate(
      [
        { conversationId: conversation.id, userId: currentUser.id, lastReadAt: new Date() },
        { conversationId: conversation.id, userId: recipientId, lastReadAt: null },
      ],
      { transaction }
    );

    return conversation.id;
  });

  return getConversationSummary(conversationId, currentUser.id);
};

const getConversationSummary = async (conversationId, userId) => {
  const conv = await Conversation.findByPk(conversationId, {
    include: [
      { model: Item, as: 'item', attributes: ['id', 'title', 'type', 'status'] },
      {
        model: ConversationParticipant,
        as: 'participants',
        include: [
          { model: User, as: 'user', attributes: ['id', 'fullName', 'avatarUrl'] },
        ],
      },
    ],
  });

  if (!conv) {
    throw new AppError('Conversation not found', 404);
  }

  const lastMessage = await Message.findOne({
    where: { conversationId },
    order: [['createdAt', 'DESC']],
    attributes: ['id', 'senderId', 'content', 'isRead', 'createdAt'],
  });

  const unreadCount = await Message.count({
    where: {
      conversationId,
      senderId: { [Op.ne]: userId },
      isRead: false,
    },
  });

  const otherParticipant = conv.participants.find((p) => p.userId !== userId)?.user || null;

  return {
    id: conv.id,
    itemId: conv.itemId,
    item: conv.item,
    lastMessageAt: conv.lastMessageAt,
    otherParticipant,
    lastMessage,
    unreadCount,
  };
};

const listConversations = async (userId) => {
  const memberships = await ConversationParticipant.findAll({
    where: { userId },
    attributes: ['conversationId'],
  });

  if (memberships.length === 0) {
    return [];
  }

  const convIds = memberships.map((m) => m.conversationId);
  const conversations = await Conversation.findAll({
    where: { id: { [Op.in]: convIds } },
    order: [['lastMessageAt', 'DESC']],
  });

  return Promise.all(conversations.map((c) => getConversationSummary(c.id, userId)));
};

const getConversationMessages = async ({ conversationId, userId, page = 1, limit = 50 }) => {
  const participant = await ensureParticipant(conversationId, userId);

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
  const offset = (pageNum - 1) * limitNum;

  // Mark incoming messages as read
  await Message.update(
    { isRead: true, readAt: new Date() },
    {
      where: {
        conversationId,
        senderId: { [Op.ne]: userId },
        isRead: false,
      },
    }
  );
  await participant.update({ lastReadAt: new Date() });

  const { count, rows } = await Message.findAndCountAll({
    where: { conversationId },
    include: [
      { model: User, as: 'sender', attributes: ['id', 'fullName', 'avatarUrl'] },
    ],
    order: [['createdAt', 'ASC']],
    limit: limitNum,
    offset,
  });

  return {
    messages: rows,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: count,
      totalPages: Math.ceil(count / limitNum) || 1,
    },
  };
};

const sendMessage = async ({ conversationId, sender, content }) => {
  if (!content || !content.trim()) {
    throw new AppError('Message content cannot be empty', 400);
  }

  await ensureParticipant(conversationId, sender.id);

  const message = await Message.create({
    conversationId,
    senderId: sender.id,
    content: content.trim(),
  });

  await Conversation.update(
    { lastMessageAt: message.createdAt },
    { where: { id: conversationId } }
  );

  const fullMessage = await Message.findByPk(message.id, {
    include: [{ model: User, as: 'sender', attributes: ['id', 'fullName', 'avatarUrl'] }],
  });

  const otherParticipants = await ConversationParticipant.findAll({
    where: {
      conversationId,
      userId: { [Op.ne]: sender.id },
    },
  });

  const io = getIO();
  if (io) {
    const recipientRooms = [
      `conversation:${conversationId}`,
      ...otherParticipants.map((participant) => `user:${participant.userId}`),
    ];
    io.to(recipientRooms).emit('message:new', fullMessage);
  }

  for (const p of otherParticipants) {
    await notificationService.createNotification({
      userId: p.userId,
      type: 'NEW_MESSAGE',
      title: `New message from ${sender.fullName}`,
      message: content.trim().slice(0, 120),
      referenceType: 'CONVERSATION',
      referenceId: conversationId,
    });
  }

  return fullMessage;
};

const markConversationRead = async ({ conversationId, userId }) => {
  const participant = await ensureParticipant(conversationId, userId);

  await Message.update(
    { isRead: true, readAt: new Date() },
    {
      where: {
        conversationId,
        senderId: { [Op.ne]: userId },
        isRead: false,
      },
    }
  );

  await participant.update({ lastReadAt: new Date() });
  return true;
};

module.exports = {
  startOrGetConversation,
  listConversations,
  getConversationMessages,
  sendMessage,
  markConversationRead,
};
