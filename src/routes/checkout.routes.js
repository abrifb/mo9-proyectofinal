const express = require('express');

const checkoutController = require('../controllers/checkout.controller');
const authenticate = require('../middlewares/authenticate');
const requireVerifiedEmail = require('../middlewares/requireVerifiedEmail');

const router = express.Router();

// El checkout primero exige autenticacion y luego correo verificado.
// Despues de eso el controlador delega la logica transaccional al servicio.
router.post('/', authenticate, requireVerifiedEmail, checkoutController.checkout);

module.exports = router;
