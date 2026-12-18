const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

let ioInstance = null;

const parseCookieToken = (cookieHeader = '') => {
  const parts = cookieHeader.split(';').map((c) => c.trim());
  const tokenPart = parts.find((c) => c.startsWith('token='));
  return tokenPart ? decodeURIComponent(tokenPart.slice(6)) : null;
};

const initSocket = (httpServer, registerHandlers) => {
  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim());

  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  ioInstance.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        parseCookieToken(socket.handshake.headers?.cookie);

      if (!token || !process.env.JWT_SECRET) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.sub, {
        attributes: ['id', 'fullName', 'role', 'status', 'campusId'],
      });

      if (!user || user.status !== 'ACTIVE') {
        return next(new Error('Account unauthorized or suspended'));
      }

      socket.user = user;
      return next();
    } catch {
      return next(new Error('Invalid authentication token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);
    if (typeof registerHandlers === 'function') {
      registerHandlers(ioInstance, socket);
    }
  });

  return ioInstance;
};

const getIO = () => ioInstance;

module.exports = {
  initSocket,
  getIO,
};
