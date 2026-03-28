const express = require('express');

const cartController = require('../controllers/cart.controller');
const authenticate = require('../middlewares/authenticate');
const validateRequest = require('../middlewares/validateRequest');
const {
  addCartItemValidations,
  updateCartItemValidations,
  itemIdParamValidations
} = require('../validators/cart.validators');

const router = express.Router();

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/items', validateRequest(addCartItemValidations), cartController.addItem);
router.patch(
  '/items/:itemId',
  validateRequest([...itemIdParamValidations, ...updateCartItemValidations]),
  cartController.updateItem
);
router.delete('/items/:itemId', validateRequest(itemIdParamValidations), cartController.removeItem);
router.delete('/', cartController.clearCart);

module.exports = router;
