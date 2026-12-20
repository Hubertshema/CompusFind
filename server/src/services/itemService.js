const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const {
  sequelize,
  Item,
  ItemImage,
  PostLike,
  Category,
  Campus,
  User,
} = require('../models');
const { uploadImageBuffer, deleteMultipleImages } = require('./cloudinaryService');
const { getIO } = require('../config/socket');
const { notifyIndexNow } = require('./indexNowService');

const emitFeedEvent = (eventName, payload, campusId = null) => {
  const io = getIO();
  if (!io) return;

  const rooms = ['feed:all'];
  if (campusId) {
    rooms.push(`campus:${campusId}`);
  }
  io.to(rooms).emit(eventName, payload);
};

const ITEM_INCLUDES = [
  {
    model: User,
    as: 'reporter',
    attributes: ['id', 'fullName', 'avatarUrl', 'campusId'],
  },
  {
    model: Category,
    as: 'category',
    attributes: ['id', 'name', 'slug', 'icon'],
  },
  {
    model: Campus,
    as: 'campus',
    attributes: ['id', 'name', 'code'],
  },
  {
    model: ItemImage,
    as: 'images',
    attributes: ['id', 'imageUrl', 'publicId', 'isPrimary', 'sortOrder'],
  },
];

const addEngagementData = async (items, viewerId = null) => {
  const itemList = Array.isArray(items) ? items : [items];
  const itemIds = itemList.map((item) => item.id);
  if (itemIds.length === 0) return items;

  const [likeCounts, viewerLikes] = await Promise.all([
    PostLike.findAll({
      attributes: ['itemId', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      where: { itemId: { [Op.in]: itemIds } },
      group: ['itemId'],
      raw: true,
    }),
    viewerId
      ? PostLike.findAll({
          attributes: ['itemId'],
          where: { itemId: { [Op.in]: itemIds }, userId: viewerId },
          raw: true,
        })
      : [],
  ]);
  const countsByItem = new Map(likeCounts.map((entry) => [entry.itemId, Number(entry.count)]));
  const likedItemIds = new Set(viewerLikes.map((entry) => entry.itemId));

  for (const item of itemList) {
    item.setDataValue('likeCount', countsByItem.get(item.id) || 0);
    item.setDataValue('isLiked', likedItemIds.has(item.id));
  }

  return items;
};

const listItems = async (filters = {}) => {
  const {
    search,
    type,
    status,
    categoryId,
    campusId,
    location,
    dateFrom,
    dateTo,
    userId,
    viewerId,
    page = 1,
    limit = 12,
  } = filters;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));

  const where = {};

  if (type) where.type = type;
  if (status) where.status = status;
  if (categoryId) where.categoryId = categoryId;
  if (campusId) where.campusId = campusId;
  if (userId) where.userId = userId;

  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } },
    ];
  }

  if (location) {
    where.location = { [Op.iLike]: `%${location}%` };
  }

  if (dateFrom || dateTo) {
    where.itemDate = {};
    if (dateFrom) where.itemDate[Op.gte] = dateFrom;
    if (dateTo) where.itemDate[Op.lte] = dateTo;
  }

  const offset = (pageNum - 1) * limitNum;

  const { count, rows } = await Item.findAndCountAll({
    where,
    include: ITEM_INCLUDES,
    order: [
      ['createdAt', 'DESC'],
      [{ model: ItemImage, as: 'images' }, 'sortOrder', 'ASC'],
    ],
    limit: limitNum,
    offset,
    distinct: true,
  });
  await addEngagementData(rows, viewerId);

  return {
    items: rows,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: count,
      totalPages: Math.ceil(count / limitNum) || 1,
    },
  };
};

const getItemById = async (itemId, viewerId = null) => {
  const item = await Item.findByPk(itemId, {
    include: ITEM_INCLUDES,
    order: [[{ model: ItemImage, as: 'images' }, 'sortOrder', 'ASC']],
  });

  if (!item) {
    throw new AppError('Item report not found', 404);
  }

  await addEngagementData(item, viewerId);
  return item;
};

const createItem = async ({ user, data, files = [] }) => {
  const category = await Category.findOne({ where: { id: data.categoryId, isActive: true } });
  if (!category) {
    throw new AppError('Selected category was not found or is inactive', 404);
  }

  const targetCampusId = data.campusId || user.campusId;
  const campus = await Campus.findOne({ where: { id: targetCampusId, isActive: true } });
  if (!campus) {
    throw new AppError('Selected campus was not found or is inactive', 404);
  }

  const uploadedImages = [];
  if (files.length > 0) {
    try {
      for (const file of files) {
        const uploaded = await uploadImageBuffer(file.buffer, 'campusfind/items');
        uploadedImages.push(uploaded);
      }
    } catch (uploadError) {
      await deleteMultipleImages(uploadedImages.map((img) => img.publicId));
      throw uploadError;
    }
  }

  try {
    const createdId = await sequelize.transaction(async (transaction) => {
      const item = await Item.create(
        {
          userId: user.id,
          campusId: campus.id,
          categoryId: category.id,
          type: data.type,
          status: 'OPEN',
          title: data.title,
          description: data.description,
          location: data.location,
          itemDate: data.itemDate,
        },
        { transaction }
      );

      if (uploadedImages.length > 0) {
        await ItemImage.bulkCreate(
          uploadedImages.map((img, index) => ({
            itemId: item.id,
            imageUrl: img.url,
            publicId: img.publicId,
            isPrimary: index === 0,
            sortOrder: index,
          })),
          { transaction }
        );
      }

      return item.id;
    });

    const createdItem = await getItemById(createdId, user.id);
    emitFeedEvent('item:created', { item: createdItem }, createdItem.campusId);
    void notifyIndexNow(createdItem.id);
    return createdItem;
  } catch (dbError) {
    await deleteMultipleImages(uploadedImages.map((img) => img.publicId));
    throw dbError;
  }
};

const ensureItemAuthorized = (item, user) => {
  if (item.userId !== user.id && user.role !== 'ADMIN') {
    throw new AppError('You are not authorized to modify this item report', 403);
  }
};

const updateItem = async ({ itemId, user, data, files = [] }) => {
  const item = await Item.findByPk(itemId, {
    include: [{ model: ItemImage, as: 'images' }],
  });

  if (!item) {
    throw new AppError('Item report not found', 404);
  }

  ensureItemAuthorized(item, user);

  if (data.categoryId) {
    const category = await Category.findOne({ where: { id: data.categoryId, isActive: true } });
    if (!category) {
      throw new AppError('Selected category was not found or is inactive', 404);
    }
  }

  const removeImageIds = data.removeImageIds || [];
  const imagesToDelete = (item.images || []).filter((img) => removeImageIds.includes(img.id));

  const uploadedImages = [];
  if (files.length > 0) {
    try {
      for (const file of files) {
        const uploaded = await uploadImageBuffer(file.buffer, 'campusfind/items');
        uploadedImages.push(uploaded);
      }
    } catch (uploadError) {
      await deleteMultipleImages(uploadedImages.map((img) => img.publicId));
      throw uploadError;
    }
  }

  const { removeImageIds: _ignored, ...updateFields } = data;

  try {
    await sequelize.transaction(async (transaction) => {
      await item.update(updateFields, { transaction });

      if (imagesToDelete.length > 0) {
        await ItemImage.destroy({
          where: { id: imagesToDelete.map((img) => img.id), itemId: item.id },
          transaction,
        });
      }

      if (uploadedImages.length > 0) {
        const currentMaxOrder = (item.images || []).reduce(
          (max, img) => Math.max(max, img.sortOrder || 0),
          -1
        );
        const hasRemainingImages =
          (item.images || []).length - imagesToDelete.length > 0;

        await ItemImage.bulkCreate(
          uploadedImages.map((img, idx) => ({
            itemId: item.id,
            imageUrl: img.url,
            publicId: img.publicId,
            isPrimary: !hasRemainingImages && idx === 0,
            sortOrder: currentMaxOrder + 1 + idx,
          })),
          { transaction }
        );
      }
    });
  } catch (dbError) {
    await deleteMultipleImages(uploadedImages.map((img) => img.publicId));
    throw dbError;
  }

  if (imagesToDelete.length > 0) {
    await deleteMultipleImages(imagesToDelete.map((img) => img.publicId));
  }

  const updatedItem = await getItemById(item.id, user.id);
  emitFeedEvent('item:updated', { item: updatedItem }, updatedItem.campusId);
  void notifyIndexNow(updatedItem.id);
  return updatedItem;
};

const updateItemStatus = async ({ itemId, user, status }) => {
  const item = await Item.findByPk(itemId);
  if (!item) {
    throw new AppError('Item report not found', 404);
  }

  ensureItemAuthorized(item, user);
  const previousStatus = item.status;
  await item.update({ status });

  const updatedItem = await getItemById(item.id, user.id);
  emitFeedEvent(
    'item:statusChanged',
    {
      itemId: updatedItem.id,
      status: updatedItem.status,
      previousStatus,
      item: updatedItem,
    },
    updatedItem.campusId
  );
  void notifyIndexNow(updatedItem.id);
  return updatedItem;
};

const deleteItem = async ({ itemId, user }) => {
  const item = await Item.findByPk(itemId, {
    include: [{ model: ItemImage, as: 'images' }],
  });

  if (!item) {
    throw new AppError('Item report not found', 404);
  }

  ensureItemAuthorized(item, user);

  const deletedMeta = {
    itemId: item.id,
    campusId: item.campusId,
    type: item.type,
  };
  const publicIds = (item.images || []).map((img) => img.publicId);
  await item.destroy();
  await deleteMultipleImages(publicIds);

  emitFeedEvent('item:deleted', deletedMeta, deletedMeta.campusId);
  void notifyIndexNow(deletedMeta.itemId);

  return true;
};

module.exports = {
  listItems,
  getItemById,
  createItem,
  updateItem,
  updateItemStatus,
  deleteItem,
};
