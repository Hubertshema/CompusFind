const { Item } = require('../models');

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const registerPostHandlers = (_io, socket) => {
  socket.on('post:join', async (postId) => {
    if (typeof postId !== 'string' || !UUID_PATTERN.test(postId)) return;

    try {
      const item = await Item.findByPk(postId, { attributes: ['id'] });
      if (item) {
        socket.join(`post:${postId}`);
      }
    } catch (error) {
      console.error('Unable to join post engagement room:', error);
      socket.emit('post:roomError', { postId });
    }
  });

  socket.on('post:leave', (postId) => {
    if (typeof postId === 'string' && UUID_PATTERN.test(postId)) {
      socket.leave(`post:${postId}`);
    }
  });
};

module.exports = registerPostHandlers;
