const asyncHandler = require('../utils/asyncHandler');
const checkoutService = require('../services/checkout.service');

const checkout = asyncHandler(async (req, res) => {
  const result = await checkoutService.checkout(req.user);

  res.status(201).json({
    ok: true,
    message: 'Checkout realizado correctamente.',
    data: result
  });
});

module.exports = {
  checkout
};
