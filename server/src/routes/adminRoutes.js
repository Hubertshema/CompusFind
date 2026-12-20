const express = require('express');
const adminController = require('../controllers/adminController');
const adminFeedbackController = require('../controllers/adminFeedbackController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  adminListFeedbackQuerySchema,
  feedbackIdParamSchema,
  updateFeedbackStatusSchema,
  updateFeedbackResponseSchema,
} = require('../validators/feedbackValidator');

const router = express.Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/stats', adminController.getStats);

router.get('/users', adminController.listUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);

router.get('/reports', adminController.listReports);
router.patch('/reports/:id/review', adminController.reviewReport);

router.get('/categories', adminController.listCategories);
router.post('/categories', adminController.createCategory);
router.patch('/categories/:id', adminController.updateCategory);

router.get('/campuses', adminController.listCampuses);
router.post('/campuses', adminController.createCampus);
router.patch('/campuses/:id', adminController.updateCampus);

router.get(
  '/feedback',
  validate(adminListFeedbackQuerySchema, 'query'),
  adminFeedbackController.listFeedback
);
router.get('/feedback/statistics', adminFeedbackController.getStatistics);
router.get(
  '/feedback/:id',
  validate(feedbackIdParamSchema, 'params'),
  adminFeedbackController.getFeedbackById
);
router.patch(
  '/feedback/:id/status',
  validate(feedbackIdParamSchema, 'params'),
  validate(updateFeedbackStatusSchema),
  adminFeedbackController.updateFeedbackStatus
);
router.patch(
  '/feedback/:id/response',
  validate(feedbackIdParamSchema, 'params'),
  validate(updateFeedbackResponseSchema),
  adminFeedbackController.respondToFeedback
);
router.delete(
  '/feedback/:id',
  validate(feedbackIdParamSchema, 'params'),
  adminFeedbackController.deleteFeedback
);

module.exports = router;
