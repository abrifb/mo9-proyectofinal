const asyncHandler = require('../utils/asyncHandler');
const productService = require('../services/product.service');

const listProducts = asyncHandler(async (req, res) => {
  const data = await productService.listProducts(req.query);

  res.status(200).json({
    ok: true,
    data
  });
});

const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug);

  res.status(200).json({
    ok: true,
    data: product
  });
});

module.exports = {
  listProducts,
  getProductBySlug
};
