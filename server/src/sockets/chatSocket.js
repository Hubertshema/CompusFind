const { ConversationParticipant } = require('../models');

const registerChatHandlers = (_io, socket) => {
  socket.on('conversation:join', async (conversationId) => {
    if (!conversationId) return;
    try {
      const membership = await ConversationParticipant.findOne({
        where: { conversationId, userId: socket.user.id },
      });
      if (membership) {
        socket.join(`conversation:${conversationId}`);
      }
    } catch {
      // Ignore invalid room join attempts
    }
  });

  socket.on('conversation:leave', (conversationId) => {
    if (!conversationId) return;
    socket.leave(`conversation:${conversationId}`);
  });
};

module.exports = registerChatHandlers;
