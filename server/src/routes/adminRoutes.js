const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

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

module.exports = router;
