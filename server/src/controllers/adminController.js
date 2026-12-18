const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const adminService = require('../services/adminService');

const parseOrThrow = (schema, body) => {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(
      'Validation failed',
      400,
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }
  return parsed.data;
};

const getStats = asyncHandler(async (_req, res) => {
  const data = await adminService.getDashboardStats();
  res.status(200).json({ success: true, data });
});

const listUsers = asyncHandler(async (req, res) => {
  const data = await adminService.listUsers(req.query);
  res.status(200).json({ success: true, data });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = parseOrThrow(
    z.object({ status: z.enum(['ACTIVE', 'SUSPENDED']) }),
    req.body
  );
  const user = await adminService.updateUserStatus({
    targetUserId: req.params.id,
    adminId: req.user.id,
    status,
  });
  res.status(200).json({
    success: true,
    message: `User ${status.toLowerCase()}`,
    data: { user },
  });
});

const listReports = asyncHandler(async (req, res) => {
  const data = await adminService.listReports(req.query);
  res.status(200).json({ success: true, data });
});

const reviewReport = asyncHandler(async (req, res) => {
  const { status, resolutionNote } = parseOrThrow(
    z.object({
      status: z.enum(['REVIEWED', 'RESOLVED', 'DISMISSED']),
      resolutionNote: z.string().trim().max(1000).nullable().optional(),
    }),
    req.body
  );
  const report = await adminService.reviewReport({
    reportId: req.params.id,
    adminId: req.user.id,
    status,
    resolutionNote,
  });
  res.status(200).json({
    success: true,
    message: 'Report updated',
    data: { report },
  });
});

const listCategories = asyncHandler(async (_req, res) => {
  const categories = await adminService.listAllCategories();
  res.status(200).json({ success: true, data: { categories } });
});

const createCategory = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(
    z.object({
      name: z.string().trim().min(2).max(100),
      description: z.string().trim().max(500).optional(),
      icon: z.string().trim().max(60).optional(),
    }),
    req.body
  );
  const category = await adminService.createCategory(payload);
  res.status(201).json({ success: true, data: { category } });
});

const updateCategory = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(
    z.object({
      name: z.string().trim().min(2).max(100).optional(),
      description: z.string().trim().max(500).nullable().optional(),
      isActive: z.boolean().optional(),
    }),
    req.body
  );
  const category = await adminService.updateCategory(req.params.id, payload);
  res.status(200).json({ success: true, data: { category } });
});

const listCampuses = asyncHandler(async (_req, res) => {
  const campuses = await adminService.listAllCampuses();
  res.status(200).json({ success: true, data: { campuses } });
});

const createCampus = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(
    z.object({
      name: z.string().trim().min(2).max(150),
      code: z.string().trim().min(2).max(30),
      domain: z.string().trim().max(120).optional(),
      location: z.string().trim().max(255).optional(),
    }),
    req.body
  );
  const campus = await adminService.createCampus(payload);
  res.status(201).json({ success: true, data: { campus } });
});

const updateCampus = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(
    z.object({
      name: z.string().trim().min(2).max(150).optional(),
      code: z.string().trim().min(2).max(30).optional(),
      domain: z.string().trim().max(120).nullable().optional(),
      location: z.string().trim().max(255).nullable().optional(),
      isActive: z.boolean().optional(),
    }),
    req.body
  );
  const campus = await adminService.updateCampus(req.params.id, payload);
  res.status(200).json({ success: true, data: { campus } });
});

module.exports = {
  getStats,
  listUsers,
  updateUserStatus,
  listReports,
  reviewReport,
  listCategories,
  createCategory,
  updateCategory,
  listCampuses,
  createCampus,
  updateCampus,
};
