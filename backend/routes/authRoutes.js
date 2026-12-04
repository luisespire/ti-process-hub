/**
 * ============================================================================
 *  Rutas: /api/auth
 * ----------------------------------------------------------------------------
 *  RF1: Autenticación institucional (@certus.edu.pe)
 *  RF2: Gestión de usuarios y roles
 * ============================================================================
 */

const express = require('express');
const {
  login,
  registrarUsuario,
  obtenerPerfil,
  listarUsuarios,
  actualizarRol,
  actualizarEstado,
  eliminarUsuario,
  listarRoles,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validarDominioInstitucional } = require('../middleware/domainMiddleware');
const { ROLES } = require('../models/User');

const router = express.Router();

/* --------------------------- Rutas públicas ------------------------------- */

/**
 * @route   POST /api/auth/login
 * @desc    Inicia sesión validando el dominio institucional (RF1)
 * @access  Público
 */
router.post('/login', validarDominioInstitucional, login);

/* --------------------------- Rutas privadas ------------------------------- */

/**
 * @route   POST /api/auth/register
 * @desc    Registra un nuevo usuario institucional (RF2)
 * @access  Privado - Administrador
 */
router.post(
  '/register',
  protect,
  authorize(ROLES.ADMINISTRADOR),
  validarDominioInstitucional,
  registrarUsuario
);

/**
 * @route   GET /api/auth/perfil
 * @desc    Devuelve los datos del usuario autenticado
 * @access  Privado - Cualquier rol
 */
router.get('/perfil', protect, obtenerPerfil);

/**
 * @route   GET /api/auth/roles
 * @desc    Devuelve el catálogo de roles disponibles
 * @access  Privado - Cualquier rol
 */
router.get('/roles', protect, listarRoles);

/**
 * @route   GET /api/auth/usuarios
 * @desc    Lista los usuarios del sistema con filtros
 * @access  Privado - Administrador
 */
router.get('/usuarios', protect, authorize(ROLES.ADMINISTRADOR), listarUsuarios);

/**
 * @route   PUT /api/auth/usuarios/:id/rol
 * @desc    Cambia el rol de un usuario (RF2)
 * @access  Privado - Administrador
 */
router.put('/usuarios/:id/rol', protect, authorize(ROLES.ADMINISTRADOR), actualizarRol);

/**
 * @route   PUT /api/auth/usuarios/:id/estado
 * @desc    Activa o desactiva un usuario (RF2)
 * @access  Privado - Administrador
 */
router.put('/usuarios/:id/estado', protect, authorize(ROLES.ADMINISTRADOR), actualizarEstado);

/**
 * @route   DELETE /api/auth/usuarios/:id
 * @desc    Elimina un usuario del sistema (RF2)
 * @access  Privado - Administrador
 */
router.delete('/usuarios/:id', protect, authorize(ROLES.ADMINISTRADOR), eliminarUsuario);

module.exports = router;
