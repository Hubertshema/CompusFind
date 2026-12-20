const asyncHandler = require('../utils/asyncHandler');
const itemService = require('../services/itemService');
const matchingService = require('../services/matchingService');

const listItems = asyncHandler(async (req, res) => {
  const result = await itemService.listItems({
    ...req.query,
    viewerId: req.user?.id,
  });
  res.status(200).json({
    success: true,
    data: result,
  });
});

const listMyItems = asyncHandler(async (req, res) => {
  const result = await itemService.listItems({
    ...req.query,
    userId: req.user.id,
    viewerId: req.user.id,
  });
  res.status(200).json({
    success: true,
    data: result,
  });
});

const getItem = asyncHandler(async (req, res) => {
  const item = await itemService.getItemById(req.params.id, req.user?.id);
  res.status(200).json({
    success: true,
    data: { item },
  });
});

const createItem = asyncHandler(async (req, res) => {
  const item = await itemService.createItem({
    user: req.user,
    data: req.body,
    files: req.files || [],
  });

  res.status(201).json({
    success: true,
    message: 'Item report created successfully',
    data: { item },
  });
});

const updateItem = asyncHandler(async (req, res) => {
  const item = await itemService.updateItem({
    itemId: req.params.id,
    user: req.user,
    data: req.body,
    files: req.files || [],
  });

  res.status(200).json({
    success: true,
    message: 'Item report updated successfully',
    data: { item },
  });
});

const updateItemStatus = asyncHandler(async (req, res) => {
  const item = await itemService.updateItemStatus({
    itemId: req.params.id,
    user: req.user,
    status: req.body.status,
  });

  res.status(200).json({
    success: true,
    message: 'Item status updated successfully',
    data: { item },
  });
});

const deleteItem = asyncHandler(async (req, res) => {
  await itemService.deleteItem({
    itemId: req.params.id,
    user: req.user,
  });

  res.status(200).json({
    success: true,
    message: 'Item report deleted successfully',
  });
});

const getItemMatches = asyncHandler(async (req, res) => {
  const matches = await matchingService.findPossibleMatches(req.params.id);
  res.status(200).json({
    success: true,
    data: { matches },
  });
});

module.exports = {
  listItems,
  listMyItems,
  getItem,
  getItemMatches,
  createItem,
  updateItem,
  updateItemStatus,
  deleteItem,
};
