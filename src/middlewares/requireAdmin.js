const AppError = require('../utils/appError');

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role_name !== 'administrador') {
    return next(new AppError('Esta accion requiere rol administrador.', 403));
  }

  return next();
}

module.exports = requireAdmin;
