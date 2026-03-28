const authService = require('../services/auth.service');
const AppError = require('../utils/appError');
const { verifyAccessToken } = require('../utils/jwt');

async function authenticate(req, res, next) {
  try {
    const authorizationHeader = req.headers.authorization || '';

    if (!authorizationHeader.startsWith('Bearer ')) {
      throw new AppError('Debes enviar un token Bearer valido.', 401);
    }

    const token = authorizationHeader.replace('Bearer ', '').trim();
    const payload = verifyAccessToken(token);
    const user = await authService.findUserById(payload.sub);

    if (!user) {
      throw new AppError('El usuario autenticado no existe.', 401);
    }

    if (!user.activo) {
      throw new AppError('La cuenta se encuentra desactivada.', 403);
    }

    req.auth = payload;
    req.user = user;

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('El token es invalido o ha expirado.', 401));
    }

    return next(error);
  }
}

module.exports = authenticate;
