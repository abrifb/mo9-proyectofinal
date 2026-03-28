const asyncHandler = require('../utils/asyncHandler');
const categoryService = require('../services/category.service');

const listCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.listCategories();

  res.status(200).json({
    ok: true,
    data: categories
  });
});

module.exports = {
  listCategories
};
