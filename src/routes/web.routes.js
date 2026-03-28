const express = require('express');

const webController = require('../controllers/web.controller');

const router = express.Router();

router.get('/', webController.home);
router.get('/catalogo', webController.catalog);
router.get('/productos/:slug', webController.productDetail);
router.get('/login', webController.login);
router.get('/registro', webController.register);
router.get('/carrito', webController.cart);
router.get('/checkout', webController.checkout);
router.get('/confirmacion', webController.confirmation);

module.exports = router;
