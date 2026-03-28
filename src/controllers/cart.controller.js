const asyncHandler = require('../utils/asyncHandler');
const cartService = require('../services/cart.service');

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCartByUser(req.user.id);

  res.status(200).json({
    ok: true,
    data: cart
  });
});

const addItem = asyncHandler(async (req, res) => {
  const cart = await cartService.addProductToCart(req.user.id, req.body);

  res.status(201).json({
    ok: true,
    message: 'Producto agregado al carrito correctamente.',
    data: cart
  });
});

const updateItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateCartItemQuantity(
    req.user.id,
    Number(req.params.itemId),
    req.body
  );

  res.status(200).json({
    ok: true,
    message: 'Cantidad actualizada correctamente.',
    data: cart
  });
});

const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeCartItem(req.user.id, Number(req.params.itemId));

  res.status(200).json({
    ok: true,
    message: 'Item eliminado del carrito correctamente.',
    data: cart
  });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user.id);

  res.status(200).json({
    ok: true,
    message: 'Carrito vaciado correctamente.',
    data: cart
  });
});

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart
};
