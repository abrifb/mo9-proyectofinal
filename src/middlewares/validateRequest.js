const AppError = require('../utils/appError');

function validateRequest(validations) {
  return function validationMiddleware(req, res, next) {
    const errors = validations
      .map((validation) => validation(req))
      .filter(Boolean);

    if (errors.length > 0) {
      return next(new AppError('La solicitud contiene errores de validacion.', 400, errors));
    }

    return next();
  };
}

module.exports = validateRequest;
