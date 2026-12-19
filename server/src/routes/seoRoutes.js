const express = require('express');
const { z } = require('zod');
const { Item } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const router = express.Router();
const sitemapQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(1000).default(1000),
});

router.get(
  '/items',
  asyncHandler(async (req, res) => {
    const queryResult = sitemapQuerySchema.safeParse(req.query);
    if (!queryResult.success) {
      throw new AppError(
        'Validation failed',
        400,
        queryResult.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }))
      );
    }

    const { page, limit } = queryResult.data;
    const { count, rows } = await Item.findAndCountAll({
      where: { status: 'OPEN' },
      attributes: ['id', 'updatedAt'],
      order: [
        ['updatedAt', 'DESC'],
        ['id', 'ASC'],
      ],
      limit,
      offset: (page - 1) * limit,
    });

    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.status(200).json({
      success: true,
      data: {
        items: rows,
        pagination: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  })
);

module.exports = router;
