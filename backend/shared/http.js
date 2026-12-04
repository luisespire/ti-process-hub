/**
 * Utilidades HTTP compartidas por todos los módulos.
 *  - HttpError: error controlado con código de estado (400, 401, 403, 404, 409...).
 *  - responder: envuelve un manejador que devuelve { status, body } y convierte
 *    los HttpError en respuestas JSON con el formato { success, message }.
 */
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function responder(manejador) {
  return async (req, res, next) => {
    try {
      const resultado = await manejador(req, res);
      return res.status(resultado.status || 200).json(resultado.body);
    } catch (error) {
      if (error instanceof HttpError) {
        return res.status(error.status).json({ success: false, message: error.message });
      }
      return next(error);
    }
  };
}

module.exports = { HttpError, responder };
