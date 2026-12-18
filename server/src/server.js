const http = require('http');
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const app = require('./app');
const { testConnection } = require('./config/database');
const { initSocket } = require('./config/socket');
const registerChatHandlers = require('./sockets/chatSocket');

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await testConnection();
    console.log('Connected to Neon PostgreSQL database.');
  } catch (error) {
    console.error('Failed to connect to PostgreSQL database:', error.message);
    process.exit(1);
  }

  const server = http.createServer(app);
  initSocket(server, registerChatHandlers);

  server.listen(PORT, () => {
    console.log(`CampusFind server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer();
