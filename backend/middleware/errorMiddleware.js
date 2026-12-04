/**
 * ============================================================================
 *  Middleware: Manejo centralizado de errores
 * ----------------------------------------------------------------------------
 *  - notFound: responde 404 cuando ninguna ruta coincide.
 *  - errorHandler: traduce errores de Mongoose/JWT a respuestas JSON uniformes.
 * ============================================================================
 */

/**
 * Ruta no encontrada (se registra después de todas las rutas válidas).
 */
function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Manejador global de errores.
 * Express identifica este middleware por sus cuatro parámetros.
 */
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Error interno del servidor.';

  // Error de CORS
  if (message.includes('no permitido por CORS')) {
    statusCode = 403;
  }

  // ID de MongoDB con formato inválido
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `El identificador "${err.value}" no es válido.`;
  }

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(' ');
  }

  // Índice único duplicado (por ejemplo, código de proceso o correo repetido)
  if (err.code === 11000) {
    statusCode = 409;
    const campo = Object.keys(err.keyValue || {}).join(', ');
    message = `El valor ingresado ya existe para el campo: ${campo}.`;
  }

  // Token JWT inválido o expirado
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token inválido.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'La sesión expiró. Vuelva a iniciar sesión.';
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[ERROR] ${req.method} ${req.originalUrl} -> ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    message,
    // El stack solo se expone en entorno de desarrollo
    ...(process.env.NODE_ENV !== 'production' ? { stack: err.stack } : {}),
  });
}

module.exports = { notFound, errorHandler };
