const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { User, Campus } = require('../models');

const extractToken = (req) => {
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const loadActiveUser = async (token) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('JWT_SECRET is not configured on the server', 500);
  }

  const decoded = jwt.verify(token, secret);
  const user = await User.findByPk(decoded.sub, {
    attributes: { exclude: ['passwordHash'] },
    include: [
      {
        model: Campus,
        as: 'campus',
        attributes: ['id', 'name', 'code'],
      },
    ],
  });

  if (!user) {
    throw new AppError('User belonging to this token no longer exists', 401);
  }

  if (user.status !== 'ACTIVE') {
    throw new AppError('Your account has been suspended. Please contact an administrator.', 403);
  }

  return user;
};

const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next(new AppError('Authentication required', 401));
  }

  req.user = await loadActiveUser(token);
  return next();
});

const optionalAuthenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    req.user = await loadActiveUser(token);
  } catch {
    req.user = null;
  }
  return next();
});

const authorize = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action', 403));
  }
  return next();
};

module.exports = {
  authenticate,
  optionalAuthenticate,
  authorize,
  extractToken,
};
