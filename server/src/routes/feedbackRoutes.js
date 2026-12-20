const express = require('express');
const { rateLimit } = require('express-rate-limit');
const feedbackController = require('../controllers/feedbackController');
const { authenticate, optionalAuthenticate } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  createFeedbackSchema,
  updateFeedbackSchema,
  feedbackIdParamSchema,
  listFeedbackQuerySchema,
} = require('../validators/feedbackValidator');

const router = express.Router();

const feedbackSubmissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many feedback submissions. Please try again later.',
  },
});

router.post(
  '/',
  feedbackSubmissionLimiter,
  optionalAuthenticate,
  validate(createFeedbackSchema),
  feedbackController.createFeedback
);
router.get(
  '/my-feedback',
  authenticate,
  validate(listFeedbackQuerySchema, 'query'),
  feedbackController.listMyFeedback
);
router.get(
  '/:id',
  authenticate,
  validate(feedbackIdParamSchema, 'params'),
  feedbackController.getMyFeedback
);
router.put(
  '/:id',
  authenticate,
  validate(feedbackIdParamSchema, 'params'),
  validate(updateFeedbackSchema),
  feedbackController.updateMyFeedback
);
router.delete(
  '/:id',
  authenticate,
  validate(feedbackIdParamSchema, 'params'),
  feedbackController.deleteMyFeedback
);

module.exports = router;
