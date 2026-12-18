const asyncHandler = require('../utils/asyncHandler');
const { Campus } = require('../models');

const listCampuses = asyncHandler(async (_req, res) => {
  const campuses = await Campus.findAll({
    where: { isActive: true },
    attributes: ['id', 'name', 'code', 'location'],
    order: [['name', 'ASC']],
  });

  res.status(200).json({
    success: true,
    data: { campuses },
  });
});

module.exports = {
  listCampuses,
};
