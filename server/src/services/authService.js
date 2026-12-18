const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { User, Campus } = require('../models');

const SALT_ROUNDS = 12;

const signToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('JWT_SECRET is not configured on the server', 500);
  }

  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      campusId: user.campusId,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

const resolveCampus = async (campusId) => {
  if (campusId) {
    const campus = await Campus.findOne({ where: { id: campusId, isActive: true } });
    if (!campus) {
      throw new AppError('Selected campus was not found or is inactive', 404);
    }
    return campus;
  }

  const defaultCampus = await Campus.findOne({
    where: { isActive: true },
    order: [['createdAt', 'ASC']],
  });

  if (!defaultCampus) {
    throw new AppError('No active campus is configured. Please run database seeders.', 500);
  }

  return defaultCampus;
};

const registerStudent = async ({ fullName, email, password, campusId, studentIdNumber, phone }) => {
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError('An account with this email already exists', 409);
  }

  const campus = await resolveCampus(campusId);
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    campusId: campus.id,
    fullName,
    email,
    passwordHash,
    studentIdNumber: studentIdNumber || null,
    phone: phone || null,
    role: 'STUDENT',
    status: 'ACTIVE',
  });

  const safeUser = user.toSafeJSON();
  safeUser.campus = { id: campus.id, name: campus.name, code: campus.code };

  const token = signToken(user);
  return { user: safeUser, token };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({
    where: { email },
    include: [
      {
        model: Campus,
        as: 'campus',
        attributes: ['id', 'name', 'code'],
      },
    ],
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.status !== 'ACTIVE') {
    throw new AppError('Your account has been suspended. Please contact an administrator.', 403);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  await user.update({ lastLoginAt: new Date() });

  const token = signToken(user);
  return { user: user.toSafeJSON(), token };
};

module.exports = {
  registerStudent,
  loginUser,
  signToken,
};
