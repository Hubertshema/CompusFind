const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerStudent(req.body);

  res.cookie('token', token, getCookieOptions());
  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { user, token },
  });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);

  res.cookie('token', token, getCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user, token },
  });
});

const logout = asyncHandler(async (_req, res) => {
  const isProduction = process.env.NODE_ENV === 'production';
  res.clearCookie('token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
};
