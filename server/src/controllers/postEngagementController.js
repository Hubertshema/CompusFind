const { createHash, randomBytes } = require('crypto');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const postEngagementService = require('../services/postEngagementService');

const VIEWER_COOKIE = 'cf_viewer';
const VIEW_PERIOD_MS = 24 * 60 * 60 * 1000;
const VIEWER_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

const getVisitorKeyHash = (req, res) => {
  let token = req.cookies?.[VIEWER_COOKIE];
  if (!token || !VIEWER_TOKEN_PATTERN.test(token)) {
    token = randomBytes(32).toString('base64url');
    res.cookie(VIEWER_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: VIEW_PERIOD_MS,
      path: '/api',
    });
  }

  return createHash('sha256').update(token).digest('hex');
};

const getLikeStatus = asyncHandler(async (req, res) => {
  const data = await postEngagementService.getLikeStatus({
    postId: req.params.id,
    userId: req.user?.id,
  });
  res.status(200).json({ success: true, data });
});

const likePost = asyncHandler(async (req, res) => {
  const data = await postEngagementService.setLikeStatus({
    postId: req.params.id,
    userId: req.user.id,
    shouldLike: true,
  });
  res.status(200).json({ success: true, data });
});

const unlikePost = asyncHandler(async (req, res) => {
  const data = await postEngagementService.setLikeStatus({
    postId: req.params.id,
    userId: req.user.id,
    shouldLike: false,
  });
  res.status(200).json({ success: true, data });
});

const recordView = asyncHandler(async (req, res) => {
  const visitorKeyHash = req.user ? null : getVisitorKeyHash(req, res);
  if (!req.user && !visitorKeyHash) {
    throw new AppError('Unable to identify anonymous viewer', 500);
  }

  const data = await postEngagementService.recordView({
    postId: req.params.id,
    userId: req.user?.id,
    visitorKeyHash,
  });
  res.status(200).json({ success: true, data });
});

module.exports = {
  getLikeStatus,
  likePost,
  unlikePost,
  recordView,
};
