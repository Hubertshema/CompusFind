const http = require('http');
const os = require('os');
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const app = require('./app');
const { testConnection } = require('./config/database');
const { initSocket } = require('./config/socket');
const registerChatHandlers = require('./sockets/chatSocket');
const registerPostHandlers = require('./sockets/postSocket');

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
  initSocket(server, (io, socket) => {
    registerChatHandlers(io, socket);
    registerPostHandlers(io, socket);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`CampusFind server running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`);
    const nets = os.networkInterfaces();
    for (const iface of Object.values(nets)) {
      for (const net of iface || []) {
        if (net.family === 'IPv4' && !net.internal) {
          console.log(`  Network: http://${net.address}:${PORT}`);
        }
      }
    }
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
