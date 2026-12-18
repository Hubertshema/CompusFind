const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const messageService = require('../services/messageService');

const startConversationSchema = z.object({
  recipientId: z.string().uuid('Valid recipient ID is required'),
  itemId: z.string().uuid('Valid item ID is required').nullable().optional(),
});

const sendMessageSchema = z.object({
  conversationId: z.string().uuid('Valid conversation ID is required').optional(),
  content: z.string().trim().min(1, 'Message content is required').max(2000),
});

const listConversations = asyncHandler(async (req, res) => {
  const conversations = await messageService.listConversations(req.user.id);
  res.status(200).json({
    success: true,
    data: { conversations },
  });
});

const startConversation = asyncHandler(async (req, res) => {
  const parsed = startConversationSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      'Validation failed',
      400,
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }

  const conversation = await messageService.startOrGetConversation({
    currentUser: req.user,
    recipientId: parsed.data.recipientId,
    itemId: parsed.data.itemId || null,
  });

  res.status(200).json({
    success: true,
    data: { conversation },
  });
});

const getMessages = asyncHandler(async (req, res) => {
  const result = await messageService.getConversationMessages({
    conversationId: req.params.id,
    userId: req.user.id,
    page: req.query.page,
    limit: req.query.limit,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

const sendMessage = asyncHandler(async (req, res) => {
  const parsed = sendMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      'Validation failed',
      400,
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }

  const conversationId = req.params.id || parsed.data.conversationId;
  if (!conversationId) {
    throw new AppError('Conversation ID is required', 400);
  }

  const message = await messageService.sendMessage({
    conversationId,
    sender: req.user,
    content: parsed.data.content,
  });

  res.status(201).json({
    success: true,
    data: { message },
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  await messageService.markConversationRead({
    conversationId: req.params.id,
    userId: req.user.id,
  });

  res.status(200).json({
    success: true,
    message: 'Conversation marked as read',
  });
});

module.exports = {
  listConversations,
  startConversation,
  getMessages,
  sendMessage,
  markAsRead,
};
