const express = require('express');
const itemController = require('../controllers/itemController');
const { authenticate } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { uploadItemImages } = require('../middleware/uploadMiddleware');
const {
  createItemSchema,
  updateItemSchema,
  updateStatusSchema,
  listItemsQuerySchema,
} = require('../validators/itemValidator');

const router = express.Router();

router.get('/', validate(listItemsQuerySchema, 'query'), itemController.listItems);
router.get('/my', authenticate, validate(listItemsQuerySchema, 'query'), itemController.listMyItems);
router.get('/:id/matches', itemController.getItemMatches);
router.get('/:id', itemController.getItem);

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
