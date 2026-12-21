const http = require('http');
const os = require('os');
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const app = require('./app');
const { sequelize, testConnection } = require('./config/database');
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
  const io = initSocket(server, (socketIo, socket) => {
    registerChatHandlers(socketIo, socket);
    registerPostHandlers(socketIo, socket);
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

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received. Shutting down gracefully...`);

    const forceTimer = setTimeout(() => {
      console.error('Graceful shutdown timed out. Forcing exit.');
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    const closeDbAndExit = async () => {
      try {
        await sequelize.close();
      } catch (err) {
        console.error('Error closing database connection:', err.message);
      }
      process.exit(0);
    };

    if (io) {
      io.close(() => {
        server.close(() => {
          void closeDbAndExit();
        });
      });
    } else {
      server.close(() => {
        void closeDbAndExit();
      });
    }
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer();
