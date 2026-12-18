const express = require('express');
const messageController = require('../controllers/messageController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', messageController.listConversations);
router.post('/', messageController.startConversation);
router.get('/:id/messages', messageController.getMessages);
router.post('/:id/messages', messageController.sendMessage);
router.patch('/:id/read', messageController.markAsRead);

module.exports = router;
