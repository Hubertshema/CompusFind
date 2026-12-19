const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const https = require('https');
const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const { sendEmail } = require('./emailService');
const { passwordResetTemplate, passwordChangedTemplate, welcomeTemplate } = require('../email-templates');
const { User, Campus } = require('../models');

const SALT_ROUNDS = 12;
const RESET_TOKEN_EXPIRY_MINUTES = 30;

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

const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ where: { email } });

  if (!user) {
    return null;
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000);

  await user.update({
    passwordResetToken: hashedToken,
    passwordResetExpires: expiresAt,
  });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

  await sendEmail({
    to: email,
    subject: 'Reset Your CampusFind Password',
    html: passwordResetTemplate({
      resetUrl,
      expiresInMinutes: RESET_TOKEN_EXPIRY_MINUTES,
    }),
    text: `Reset your CampusFind password at: ${resetUrl}. This link expires in ${RESET_TOKEN_EXPIRY_MINUTES} minutes.`,
  });

  return null;
};

const resetPassword = async ({ token, password, confirmPassword }) => {
  if (password !== confirmPassword) {
    throw new AppError('Password confirmation does not match', 400);
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    where: {
      passwordResetToken: hashedToken,
      passwordResetExpires: { [Op.gt]: new Date() },
    },
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  await user.update({
    passwordHash,
    passwordResetToken: null,
    passwordResetExpires: null,
  });

  await sendEmail({
    to: user.email,
    subject: 'Your CampusFind Password Has Been Changed',
    html: passwordChangedTemplate({ userName: user.fullName }),
    text: `Hello ${user.fullName}, your CampusFind account password has been successfully updated.`,
  });

  return { user: user.toSafeJSON() };
};

const changePassword = async ({ userId, currentPassword, newPassword, confirmNewPassword }) => {
  if (newPassword !== confirmNewPassword) {
    throw new AppError('New password confirmation does not match', 400);
  }

  const user = await User.findByPk(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isCurrentPasswordValid) {
    throw new AppError('Current password is incorrect', 401);
  }

  const isSamePassword = await bcrypt.compare(newPassword, user.passwordHash);
  if (isSamePassword) {
    throw new AppError('New password must be different from the current password', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await user.update({ passwordHash });

  await sendEmail({
    to: user.email,
    subject: 'Your CampusFind Password Has Been Changed',
    html: passwordChangedTemplate({ userName: user.fullName }),
    text: `Hello ${user.fullName}, your CampusFind account password has been successfully updated.`,
  });

  return { user: user.toSafeJSON() };
};

const GOOGLE_CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
let googleCertsCache = { keys: null, fetchedAt: 0 };
const CERTS_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const fetchGooglePublicKeys = async () => {
  const now = Date.now();
  if (googleCertsCache.keys && now - googleCertsCache.fetchedAt < CERTS_CACHE_TTL_MS) {
    return googleCertsCache.keys;
  }

  const keys = await new Promise((resolve, reject) => {
    https
      .get(GOOGLE_CERTS_URL, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data).keys);
          } catch (e) {
            reject(new Error('Failed to parse Google public keys'));
          }
        });
      })
      .on('error', reject);
  });

  googleCertsCache = { keys, fetchedAt: now };
  return keys;
};

const base64UrlDecode = (str) => {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return Buffer.from(base64, 'base64');
};

const verifyGoogleIdToken = async (credential) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new AppError('Google OAuth is not configured on the server', 500);
  }

  const parts = credential.split('.');
  if (parts.length !== 3) {
    throw new AppError('Invalid Google credential format', 400);
  }

  const header = JSON.parse(base64UrlDecode(parts[0]).toString('utf8'));
  const payload = JSON.parse(base64UrlDecode(parts[1]).toString('utf8'));

  if (payload.iss !== 'accounts.google.com' && payload.iss !== 'https://accounts.google.com') {
    throw new AppError('Invalid Google token issuer', 400);
  }

  if (payload.aud !== clientId) {
    throw new AppError('Invalid Google token audience', 400);
  }

  if (payload.exp && payload.exp * 1000 < Date.now()) {
    throw new AppError('Google token has expired', 400);
  }

  const keys = await fetchGooglePublicKeys();
  const key = keys.find((k) => k.kid === header.kid);
  if (!key) {
    throw new AppError('Unable to find matching Google public key', 400);
  }

  const signingInput = `${parts[0]}.${parts[1]}`;
  const signature = base64UrlDecode(parts[2]);

  const isValid = await new Promise((resolve) => {
    const verify = crypto.createVerify(key.alg || 'RS256');
    verify.update(signingInput);
    verify.end();
    resolve(
      verify.verify(
        {
          key: `-----BEGIN PUBLIC KEY-----\n${key.public_key}\n-----END PUBLIC KEY-----`,
          padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        signature
      )
    );
  });

  if (!isValid) {
    throw new AppError('Invalid Google token signature', 400);
  }

  return payload;
};

const googleAuth = async ({ credential }) => {
  const payload = await verifyGoogleIdToken(credential);

  const { sub: googleId, email, name, picture } = payload;

  if (!email) {
    throw new AppError('Google account has no email address', 400);
  }

  const existingByGoogleId = await User.findOne({ where: { googleId } });
  if (existingByGoogleId) {
    await existingByGoogleId.update({ lastLoginAt: new Date() });
    const token = signToken(existingByGoogleId);
    return { user: existingByGoogleId.toSafeJSON(), token };
  }

  const existingByEmail = await User.findOne({ where: { email } });
  if (existingByEmail) {
    if (existingByEmail.authProvider === 'GOOGLE' && !existingByEmail.googleId) {
      await existingByEmail.update({ googleId, lastLoginAt: new Date() });
      const token = signToken(existingByEmail);
      return { user: existingByEmail.toSafeJSON(), token };
    }
    throw new AppError(
      'An account with this email already exists. Please sign in with your password.',
      409
    );
  }

  const campus = await resolveCampus(null);

  const user = await User.create({
    campusId: campus.id,
    fullName: name || email.split('@')[0],
    email,
    passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString('hex'), SALT_ROUNDS),
    avatarUrl: picture || null,
    role: 'STUDENT',
    status: 'ACTIVE',
    authProvider: 'GOOGLE',
    googleId,
  });

  await sendEmail({
    to: email,
    subject: 'Welcome to CampusFind',
    html: welcomeTemplate({ userName: user.fullName }),
    text: `Welcome to CampusFind, ${user.fullName}!`,
  });

  const safeUser = user.toSafeJSON();
  safeUser.campus = { id: campus.id, name: campus.name, code: campus.code };

  const token = signToken(user);
  return { user: safeUser, token };
};

module.exports = {
  registerStudent,
  loginUser,
  signToken,
  forgotPassword,
  resetPassword,
  changePassword,
  googleAuth,
};
