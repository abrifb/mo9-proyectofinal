function errorHandler(error, req, res, next) {
  // next queda declarado porque Express identifica asi este middleware
  // como manejador de errores, aunque en este caso no lo usemos.
  void next;

  const statusCode = error.statusCode || 500;
  const isOperationalError = statusCode < 500;

  // En desarrollo mostramos mas detalle para aprender y depurar.
  // En produccion conviene no exponer internals innecesarios.
  res.status(statusCode).json({
    ok: false,
    message: error.message || 'Error interno del servidor',
    ...(error.details && error.details.length > 0 && {
      errors: error.details
    }),
    ...(process.env.NODE_ENV !== 'production' && {
      stack: error.stack,
      type: isOperationalError ? 'operational' : 'unexpected'
    })
  });
}

module.exports = errorHandler;
