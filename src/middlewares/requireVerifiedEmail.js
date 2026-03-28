const AppError = require('../utils/appError');

function requireVerifiedEmail(req, res, next) {
  // Este middleware se puede reutilizar en checkout u otras acciones sensibles.
  // Asi centralizamos la regla de negocio: no se compra sin correo validado.
  if (!req.user || !req.user.email_verificado) {
    return next(
      new AppError(
        'Debes validar tu correo antes de realizar esta accion.',
        403,
        [{ field: 'email', message: 'El correo aun no ha sido verificado.' }]
      )
    );
  }

  return next();
}

module.exports = requireVerifiedEmail;
