const express = require('express');
const itemController = require('../controllers/itemController');
const { authenticate, optionalAuthenticate } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { uploadItemImages } = require('../middleware/uploadMiddleware');
const {
  createItemSchema,
  updateItemSchema,
  updateStatusSchema,
  listItemsQuerySchema,
  itemIdParamSchema,
} = require('../validators/itemValidator');
const postEngagementController = require('../controllers/postEngagementController');

const router = express.Router();

router.get('/', optionalAuthenticate, validate(listItemsQuerySchema, 'query'), itemController.listItems);
router.get('/my', authenticate, validate(listItemsQuerySchema, 'query'), itemController.listMyItems);
router.get(
  '/:id/likes',
  optionalAuthenticate,
  validate(itemIdParamSchema, 'params'),
  postEngagementController.getLikeStatus
);
router.post(
  '/:id/view',
  optionalAuthenticate,
  validate(itemIdParamSchema, 'params'),
  postEngagementController.recordView
);
router.post(
  '/:id/like',
  authenticate,
  validate(itemIdParamSchema, 'params'),
  postEngagementController.likePost
);
router.delete(
  '/:id/like',
  authenticate,
  validate(itemIdParamSchema, 'params'),
  postEngagementController.unlikePost
);
router.get('/:id/matches', itemController.getItemMatches);
router.get('/:id', optionalAuthenticate, validate(itemIdParamSchema, 'params'), itemController.getItem);

router.post(
  '/',
  authenticate,
  uploadItemImages,
  validate(createItemSchema),
  itemController.createItem
);

router.patch(
  '/:id',
  authenticate,
  uploadItemImages,
  validate(updateItemSchema),
  itemController.updateItem
);

router.patch(
  '/:id/status',
  authenticate,
  validate(updateStatusSchema),
  itemController.updateItemStatus
);

router.delete('/:id', authenticate, itemController.deleteItem);

module.exports = router;
