/**
 * ============================================================================
 *  Controlador: Autenticación y gestión de usuarios
 * ----------------------------------------------------------------------------
 *  RF1: Login institucional restringido a @certus.edu.pe
 *  RF2: Administración de usuarios y roles (Administrador, Editor, Lector)
 * ============================================================================
 */

const User = require('../models/User');
const Metric = require('../models/Metric');
const { generarToken } = require('../middleware/authMiddleware');
const { esCorreoInstitucional, DOMAIN } = require('../middleware/domainMiddleware');
const { ROLES } = require('../models/User');

/* ===========================================================================
 *  POST /api/auth/login  ->  Inicio de sesión (público)
 * ========================================================================= */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Debe ingresar su correo institucional y contraseña.',
      });
    }

    // RF1: validación del dominio institucional
    if (!esCorreoInstitucional(email)) {
      return res.status(403).json({
        success: false,
        message: `Acceso restringido: solo se permiten correos con el dominio @${DOMAIN}.`,
      });
    }

    // Se solicita explícitamente el campo password (select: false en el esquema)
    const usuario = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas. Verifique su correo y contraseña.',
      });
    }

    if (!usuario.activo) {
      return res.status(403).json({
        success: false,
        message: 'Su cuenta está desactivada. Contacte al Administrador de TI.',
      });
    }

    const passwordValido = await usuario.compararPassword(password);

    if (!passwordValido) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas. Verifique su correo y contraseña.',
      });
    }

    // Se actualiza la fecha del último acceso
    usuario.ultimoAcceso = new Date();
    await usuario.save({ validateBeforeSave: false });

    return res.status(200).json({
      success: true,
      message: 'Autenticación exitosa.',
      token: generarToken(usuario),
      usuario: usuario.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  POST /api/auth/register  ->  Registro de usuarios (solo Administrador)
 * ========================================================================= */
async function registrarUsuario(req, res, next) {
  try {
    const { nombre, email, password, rol, area, cargo } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Los campos nombre, email y password son obligatorios.',
      });
    }

    // RF1: validación del dominio institucional antes de crear la cuenta
    if (!esCorreoInstitucional(email)) {
      return res.status(403).json({
        success: false,
        message: `Acceso restringido: solo se permiten correos con el dominio @${DOMAIN}.`,
      });
    }

    const existente = await User.findOne({ email: email.trim().toLowerCase() });
    if (existente) {
      return res.status(409).json({
        success: false,
        message: 'Ya existe un usuario registrado con ese correo institucional.',
      });
    }

    const usuario = await User.create({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password,
      rol: Object.values(ROLES).includes(rol) ? rol : ROLES.LECTOR,
      area: area || 'Tecnologías de la Información',
      cargo: cargo || 'Colaborador',
    });

    return res.status(201).json({
      success: true,
      message: 'Usuario registrado correctamente.',
      usuario: usuario.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  GET /api/auth/perfil  ->  Datos del usuario autenticado (privado)
 * ========================================================================= */
async function obtenerPerfil(req, res, next) {
  try {
    return res.status(200).json({
      success: true,
      usuario: req.user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  GET /api/auth/usuarios  ->  Listado de usuarios (solo Administrador)
 * ========================================================================= */
async function listarUsuarios(req, res, next) {
  try {
    const { rol, activo, search } = req.query;
    const filtro = {};

    if (rol) filtro.rol = rol;
    if (activo !== undefined && activo !== '') filtro.activo = activo === 'true';
    if (search) {
      filtro.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const usuarios = await User.find(filtro).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: usuarios.length,
      usuarios: usuarios.map((usuario) => usuario.toSafeJSON()),
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  PUT /api/auth/usuarios/:id/rol  ->  Cambio de rol (solo Administrador)
 * ========================================================================= */
async function actualizarRol(req, res, next) {
  try {
    const { rol } = req.body;

    if (!Object.values(ROLES).includes(rol)) {
      return res.status(400).json({
        success: false,
        message: `Rol inválido. Valores permitidos: ${Object.values(ROLES).join(', ')}.`,
      });
    }

    // Protección: un administrador no puede degradar su propio rol
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'No puede modificar su propio rol.',
      });
    }

    const usuario = await User.findByIdAndUpdate(
      req.params.id,
      { rol },
      { new: true, runValidators: true }
    );

    if (!usuario) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
    }

    await Metric.create({
      accion: 'actualizacion',
      usuario: req.user._id,
      detalle: `Rol de ${usuario.email} actualizado a ${rol}`,
    });

    return res.status(200).json({
      success: true,
      message: `Rol actualizado a ${rol}.`,
      usuario: usuario.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  PUT /api/auth/usuarios/:id/estado  ->  Activar / desactivar (Administrador)
 * ========================================================================= */
async function actualizarEstado(req, res, next) {
  try {
    const { activo } = req.body;

    if (typeof activo !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'El campo "activo" debe ser verdadero o falso.',
      });
    }

    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'No puede desactivar su propia cuenta.',
      });
    }

    const usuario = await User.findByIdAndUpdate(
      req.params.id,
      { activo },
      { new: true, runValidators: true }
    );

    if (!usuario) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
    }

    return res.status(200).json({
      success: true,
      message: `Usuario ${activo ? 'activado' : 'desactivado'} correctamente.`,
      usuario: usuario.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  DELETE /api/auth/usuarios/:id  ->  Eliminar usuario (solo Administrador)
 * ========================================================================= */
async function eliminarUsuario(req, res, next) {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'No puede eliminar su propia cuenta.',
      });
    }

    const usuario = await User.findByIdAndDelete(req.params.id);

    if (!usuario) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Usuario eliminado correctamente.',
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  GET /api/auth/roles  ->  Catálogo de roles (privado)
 * ========================================================================= */
async function listarRoles(req, res, next) {
  try {
    return res.status(200).json({
      success: true,
      roles: Object.values(ROLES),
      dominioInstitucional: `@${DOMAIN}`,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
  registrarUsuario,
  obtenerPerfil,
  listarUsuarios,
  actualizarRol,
  actualizarEstado,
  eliminarUsuario,
  listarRoles,
};
