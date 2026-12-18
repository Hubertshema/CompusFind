const asyncHandler = require('../utils/asyncHandler');
const { Category } = require('../models');

const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.findAll({
    where: { isActive: true },
    attributes: ['id', 'name', 'slug', 'description', 'icon'],
    order: [['name', 'ASC']],
  });

  res.status(200).json({
    success: true,
    data: { categories },
  });
});

module.exports = {
  listCategories,
};
