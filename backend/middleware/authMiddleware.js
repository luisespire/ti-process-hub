/**
 * ============================================================================
 *  Middleware: Autenticación JWT y control de acceso por roles (RF2)
 * ----------------------------------------------------------------------------
 *  - protect: valida el token Bearer y adjunta el usuario autenticado a req.user
 *  - authorize: restringe el endpoint a los roles indicados
 * ============================================================================
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verifica el token JWT enviado en el encabezado Authorization.
 * Formato esperado: "Authorization: Bearer <token>"
 */
async function protect(req, res, next) {
  const authHeader = req.headers.authorization || '';

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'No autorizado: falta el token de acceso.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const usuario = await User.findById(payload.id);

    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'No autorizado: el usuario del token ya no existe.',
      });
    }

    if (!usuario.activo) {
      return res.status(403).json({
        success: false,
        message: 'Su cuenta está desactivada. Contacte al Administrador de TI.',
      });
    }

    req.user = usuario;
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'No autorizado: token inválido o expirado.',
    });
  }
}

/**
 * Restringe el acceso según los roles permitidos.
 * Uso: router.post('/', protect, authorize('Administrador', 'Editor'), controlador)
 * @param  {...string} rolesPermitidos Roles habilitados para la ruta.
 */
function authorize(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'No autorizado: se requiere autenticación previa.',
      });
    }

    if (!rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({
        success: false,
        message: `Acceso denegado: su rol "${req.user.rol}" no tiene permisos para esta operación.`,
      });
    }

    return next();
  };
}

/**
 * Genera un token JWT firmado para el usuario indicado.
 * @param {import('mongoose').Document} usuario Documento de usuario.
 * @returns {string} Token JWT.
 */
function generarToken(usuario) {
  return jwt.sign(
    { id: usuario._id, email: usuario.email, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

module.exports = { protect, authorize, generarToken };
