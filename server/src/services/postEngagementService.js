const AppError = require('../utils/AppError');
const { sequelize, Item, PostLike, PostView } = require('../models');
const { getIO } = require('../config/socket');

const emitPostUpdate = (eventName, payload) => {
  const io = getIO();
  if (io) {
    io.to(`post:${payload.postId}`).emit(eventName, payload);
  }
};

const getLikeStatus = async ({ postId, userId = null }) => {
  const item = await Item.findByPk(postId, { attributes: ['id'] });
  if (!item) {
    throw new AppError('Item report not found', 404);
  }

  const [likeCount, isLiked] = await Promise.all([
    PostLike.count({ where: { itemId: postId } }),
    userId ? PostLike.findOne({ where: { itemId: postId, userId }, attributes: ['id'] }) : null,
  ]);

  return { postId, likeCount, isLiked: Boolean(isLiked) };
};

const setLikeStatus = async ({ postId, userId, shouldLike }) => {
  const result = await sequelize.transaction(async (transaction) => {
    const item = await Item.findByPk(postId, {
      attributes: ['id'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!item) {
      throw new AppError('Item report not found', 404);
    }

    let changed = false;
    if (shouldLike) {
      const [, created] = await PostLike.findOrCreate({
        where: { itemId: postId, userId },
        defaults: { itemId: postId, userId },
        transaction,
      });
      changed = created;
    } else {
      changed = (await PostLike.destroy({
        where: { itemId: postId, userId },
        transaction,
      })) > 0;
    }

    const likeCount = await PostLike.count({
      where: { itemId: postId },
      transaction,
    });
    return { postId, likeCount, isLiked: shouldLike ? true : false, changed };
  });

  if (result.changed) {
    emitPostUpdate('post:likesUpdated', {
      postId: result.postId,
      likeCount: result.likeCount,
      isLiked: result.isLiked,
    });
  }

  return {
    postId: result.postId,
    likeCount: result.likeCount,
    isLiked: result.isLiked,
  };
};

const recordView = async ({ postId, userId = null, visitorKeyHash = null }) => {
  const result = await sequelize.transaction(async (transaction) => {
    const item = await Item.findByPk(postId, {
      attributes: ['id', 'userId', 'viewCount'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!item) {
      throw new AppError('Item report not found', 404);
    }

    if (userId && item.userId === userId) {
      return { postId, viewCount: item.viewCount, counted: false };
    }

    const where = userId
      ? { itemId: postId, userId }
      : { itemId: postId, visitorKeyHash };
    const defaults = {
      itemId: postId,
      userId,
      visitorKeyHash: userId ? null : visitorKeyHash,
    };
    const [, counted] = await PostView.findOrCreate({ where, defaults, transaction });

    if (counted) {
      await item.increment('viewCount', { by: 1, transaction });
      await item.reload({ transaction });
    }

    return { postId, viewCount: item.viewCount, counted };
  });

  if (result.counted) {
    emitPostUpdate('post:viewsUpdated', {
      postId: result.postId,
      viewCount: result.viewCount,
    });
  }

  return result;
};

const getPostEngagementStats = async () => {
  const [totalPosts, totalLikes, totalViews, mostLikedPosts, mostViewedPosts] =
    await Promise.all([
      Item.count(),
      PostLike.count(),
      PostView.count(),
      Item.findAll({
        attributes: [
          'id',
          'title',
          'type',
          [sequelize.fn('COUNT', sequelize.col('likes.id')), 'likeCount'],
        ],
        include: [{ model: PostLike, as: 'likes', attributes: [], required: false }],
        group: ['Item.id'],
        order: [
          [sequelize.literal('"likeCount"'), 'DESC'],
          ['createdAt', 'DESC'],
        ],
        limit: 5,
        subQuery: false,
        raw: true,
      }),
      Item.findAll({
        attributes: ['id', 'title', 'type', 'viewCount'],
        order: [
          ['viewCount', 'DESC'],
          ['createdAt', 'DESC'],
        ],
        limit: 5,
        raw: true,
      }),
    ]);

  return {
    totalPosts,
    totalLikes,
    totalViews,
    mostLikedPosts: mostLikedPosts.map((item) => ({
      ...item,
      likeCount: Number(item.likeCount),
    })),
    mostViewedPosts,
  };
};

module.exports = {
  getLikeStatus,
  setLikeStatus,
  recordView,
  getPostEngagementStats,
};
