/**
 * Módulo de autenticación (CU-01 Iniciar sesión, CU-07 Validar correo institucional).
 */
const User = require('../../models/User');
const { generarToken } = require('../../middleware/authMiddleware');
const { esCorreoInstitucional, DOMAIN } = require('../../middleware/domainMiddleware');
const { HttpError } = require('../../shared/http');

const MENSAJE_CREDENCIALES = 'Credenciales inválidas. Verifique su correo y contraseña.';

async function iniciarSesion(email, password) {
  if (!email || !password) {
    throw new HttpError(400, 'Debe ingresar su correo institucional y contraseña.');
  }
  // CU-07: el correo debe pertenecer al dominio institucional
  if (!esCorreoInstitucional(email)) {
    throw new HttpError(403, `Acceso restringido: solo se permiten correos con el dominio @${DOMAIN}.`);
  }
  const usuario = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!usuario) throw new HttpError(401, MENSAJE_CREDENCIALES);
  if (!usuario.activo) {
    throw new HttpError(403, 'Su cuenta está desactivada. Contacte al Administrador de TI.');
  }
  const passwordValido = await usuario.compararPassword(password);
  if (!passwordValido) throw new HttpError(401, MENSAJE_CREDENCIALES);

  usuario.ultimoAcceso = new Date();
  await usuario.save({ validateBeforeSave: false });
  return { token: generarToken(usuario), usuario: usuario.toSafeJSON() };
}

module.exports = { iniciarSesion };
