const express = require('express');

const authRouter = require('./auth.routes');
const brandsRouter = require('./brands.routes');
const cartRouter = require('./cart.routes');
const categoriesRouter = require('./categories.routes');
const checkoutRouter = require('./checkout.routes');
const healthRouter = require('./health.routes');
const homeRouter = require('./home.routes');
const productsRouter = require('./products.routes');

const router = express.Router();

// Ruta de estado de la API.
// Es la primera ruta util para verificar si el backend esta vivo.
router.use('/health', healthRouter);
router.use('/home', homeRouter);
router.use('/auth', authRouter);
router.use('/categories', categoriesRouter);
router.use('/brands', brandsRouter);
router.use('/products', productsRouter);
router.use('/cart', cartRouter);
router.use('/checkout', checkoutRouter);

module.exports = router;
