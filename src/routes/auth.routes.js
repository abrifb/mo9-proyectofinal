const express = require('express');

const authController = require('../controllers/auth.controller');
const authenticate = require('../middlewares/authenticate');
const validateRequest = require('../middlewares/validateRequest');
const {
  registerValidations,
  loginValidations,
  verifyEmailValidations
} = require('../validators/auth.validators');

const router = express.Router();

// Flujo pedagogico del modulo:
// 1. register crea usuario + token de verificacion.
// 2. verify-email confirma el correo.
// 3. login emite JWT para requests protegidos.
// 4. me devuelve los datos del usuario autenticado.
router.post('/register', validateRequest(registerValidations), authController.register);
router.post('/login', validateRequest(loginValidations), authController.login);
router.get('/me', authenticate, authController.me);
router.post('/verify-email/request', authenticate, authController.resendVerificationEmail);
router.get('/verify-email', validateRequest(verifyEmailValidations), authController.verifyEmail);
router.post('/verify-email', validateRequest(verifyEmailValidations), authController.verifyEmail);

module.exports = router;
