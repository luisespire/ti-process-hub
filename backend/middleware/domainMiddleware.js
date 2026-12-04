/**
 * ============================================================================
 *  Middleware: Validación del dominio institucional (RF1)
 * ----------------------------------------------------------------------------
 *  Garantiza que las operaciones de registro y login solo acepten correos
 *  pertenecientes al dominio @certus.edu.pe.
 * ============================================================================
 */

const DOMAIN = process.env.INSTITUTIONAL_DOMAIN || 'certus.edu.pe';

// Regex institucional reutilizable
const INSTITUTIONAL_EMAIL_REGEX = new RegExp(`^[A-Za-z0-9._%+-]+@${DOMAIN.replace('.', '\\.')}$`, 'i');

/**
 * Indica si un correo pertenece al dominio institucional.
 * @param {string} email Correo a evaluar.
 * @returns {boolean}
 */
function esCorreoInstitucional(email) {
  if (!email || typeof email !== 'string') return false;
  return INSTITUTIONAL_EMAIL_REGEX.test(email.trim());
}

/**
 * Middleware que valida el campo `email` del cuerpo de la petición.
 * Responde 403 cuando el correo no pertenece a @certus.edu.pe.
 */
function validarDominioInstitucional(req, res, next) {
  const { email } = req.body;

  if (!email || typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({
      success: false,
      message: 'El correo institucional es obligatorio.',
    });
  }

  if (!esCorreoInstitucional(email)) {
    return res.status(403).json({
      success: false,
      message: `Acceso restringido: solo se permiten correos con el dominio @${DOMAIN}.`,
    });
  }

  // Se normaliza el correo antes de continuar con el controlador
  req.body.email = email.trim().toLowerCase();
  return next();
}

module.exports = {
  validarDominioInstitucional,
  esCorreoInstitucional,
  INSTITUTIONAL_EMAIL_REGEX,
  DOMAIN,
};
