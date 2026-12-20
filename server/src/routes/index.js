const express = require('express');
const { testConnection } = require('../config/database');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const campusRoutes = require('./campusRoutes');
const categoryRoutes = require('./categoryRoutes');
const itemRoutes = require('./itemRoutes');
const conversationRoutes = require('./conversationRoutes');
const messageRoutes = require('./messageRoutes');
const claimRoutes = require('./claimRoutes');
const notificationRoutes = require('./notificationRoutes');
const reportRoutes = require('./reportRoutes');
const adminRoutes = require('./adminRoutes');
const seoRoutes = require('./seoRoutes');
const feedbackRoutes = require('./feedbackRoutes');

const router = express.Router();

router.get('/health', async (_req, res) => {
  try {
    await testConnection();
    res.status(200).json({
      success: true,
      message: 'CampusFind API is healthy',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'CampusFind API is running, but database connection failed',
      database: 'disconnected',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/campuses', campusRoutes);
router.use('/categories', categoryRoutes);
router.use('/items', itemRoutes);
router.use('/posts', itemRoutes);
router.use('/conversations', conversationRoutes);
router.use('/messages', messageRoutes);
router.use('/claims', claimRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/admin', adminRoutes);
router.use('/seo', seoRoutes);

module.exports = router;
