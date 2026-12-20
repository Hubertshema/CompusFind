const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const { User, Item, Claim, Report, Category, Campus } = require('../models');
const { getPostEngagementStats } = require('./postEngagementService');

const getDashboardStats = async () => {
  const [
    totalStudents,
    totalLostReports,
    totalFoundReports,
    recoveredItems,
    openReports,
    pendingClaims,
    pendingModerationReports,
    recentItems,
    engagementStats,
  ] = await Promise.all([
    User.count({ where: { role: 'STUDENT' } }),
    Item.count({ where: { type: 'LOST' } }),
    Item.count({ where: { type: 'FOUND' } }),
    Item.count({ where: { status: { [Op.in]: ['RECOVERED', 'RETURNED'] } } }),
    Item.count({ where: { status: 'OPEN' } }),
    Claim.count({ where: { status: 'PENDING' } }),
    Report.count({ where: { status: 'PENDING' } }),
    Item.findAll({
      limit: 8,
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'title', 'type', 'status', 'location', 'createdAt'],
      include: [{ model: User, as: 'reporter', attributes: ['id', 'fullName'] }],
    }),
    getPostEngagementStats(),
  ]);

  return {
    stats: {
      totalStudents,
      totalLostReports,
      totalFoundReports,
      recoveredItems,
      openReports,
      pendingClaims,
      pendingModerationReports,
      totalPosts: engagementStats.totalPosts,
      totalLikes: engagementStats.totalLikes,
      totalViews: engagementStats.totalViews,
    },
    engagement: {
      mostLikedPosts: engagementStats.mostLikedPosts,
      mostViewedPosts: engagementStats.mostViewedPosts,
    },
    recentActivities: recentItems,
  };
};

const listUsers = async ({ search, status, role, campusId, page = 1, limit = 20 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const offset = (pageNum - 1) * limitNum;

  const where = {};
  if (status) where.status = status;
  if (role) where.role = role;
  if (campusId) where.campusId = campusId;
  if (search) {
    where[Op.or] = [
      { fullName: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
      { studentIdNumber: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['passwordHash'] },
    include: [{ model: Campus, as: 'campus', attributes: ['id', 'name', 'code'] }],
    order: [['createdAt', 'DESC']],
    limit: limitNum,
    offset,
  });

  return {
    users: rows,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: count,
      totalPages: Math.ceil(count / limitNum) || 1,
    },
  };
};

const updateUserStatus = async ({ targetUserId, adminId, status }) => {
  if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
    throw new AppError('Status must be ACTIVE or SUSPENDED', 400);
  }
  if (targetUserId === adminId) {
    throw new AppError('Administrators cannot suspend their own account', 400);
  }

  const user = await User.findByPk(targetUserId, {
    attributes: { exclude: ['passwordHash'] },
  });
  if (!user) {
    throw new AppError('User not found', 404);
  }

  await user.update({ status });
  return user;
};

const listReports = async ({ status, page = 1, limit = 20 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const offset = (pageNum - 1) * limitNum;

  const where = {};
  if (status) where.status = status;

  const { count, rows } = await Report.findAndCountAll({
    where,
    include: [
      { model: User, as: 'reporter', attributes: ['id', 'fullName', 'email'] },
      { model: Campus, as: 'campus', attributes: ['id', 'name', 'code'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: limitNum,
    offset,
  });

  return {
    reports: rows,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: count,
      totalPages: Math.ceil(count / limitNum) || 1,
    },
  };
};

const reviewReport = async ({ reportId, adminId, status, resolutionNote = null }) => {
  if (!['REVIEWED', 'RESOLVED', 'DISMISSED'].includes(status)) {
    throw new AppError('Invalid report review status', 400);
  }

  const report = await Report.findByPk(reportId);
  if (!report) {
    throw new AppError('Report not found', 404);
  }

  await report.update({
    status,
    reviewedBy: adminId,
    resolutionNote,
    reviewedAt: new Date(),
  });

  return report;
};

const listAllCategories = () => Category.findAll({ order: [['name', 'ASC']] });

const createCategory = async ({ name, description, icon }) => {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return Category.create({
    name: name.trim(),
    slug,
    description: description || null,
    icon: icon || 'package',
    isActive: true,
  });
};

const updateCategory = async (categoryId, updates) => {
  const category = await Category.findByPk(categoryId);
  if (!category) {
    throw new AppError('Category not found', 404);
  }
  await category.update(updates);
  return category;
};

const listAllCampuses = () => Campus.findAll({ order: [['name', 'ASC']] });

const createCampus = async ({ name, code, domain, location }) => {
  return Campus.create({
    name: name.trim(),
    code: code.trim().toUpperCase(),
    domain: domain || null,
    location: location || null,
    isActive: true,
  });
};

const updateCampus = async (campusId, updates) => {
  const campus = await Campus.findByPk(campusId);
  if (!campus) {
    throw new AppError('Campus not found', 404);
  }
  if (updates.code) {
    updates.code = updates.code.trim().toUpperCase();
  }
  await campus.update(updates);
  return campus;
};

module.exports = {
  getDashboardStats,
  listUsers,
  updateUserStatus,
  listReports,
  reviewReport,
  listAllCategories,
  createCategory,
  updateCategory,
  listAllCampuses,
  createCampus,
  updateCampus,
};
