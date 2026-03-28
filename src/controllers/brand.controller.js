const asyncHandler = require('../utils/asyncHandler');
const brandService = require('../services/brand.service');

const listBrands = asyncHandler(async (req, res) => {
  const brands = await brandService.listBrands(req.query);

  res.status(200).json({
    ok: true,
    data: brands
  });
});

module.exports = {
  listBrands
};
