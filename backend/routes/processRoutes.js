/**
 * ============================================================================
 *  Rutas: /api/processes
 * ----------------------------------------------------------------------------
 *  RF3: CRUD de procesos categorizados por área.
 *  RF4: Buscador inteligente y catálogos de filtros.
 *  RF5: Ficha técnica para la descarga simulada en PDF.
 * ============================================================================
 */

const express = require('express');
const {
  listarProcesos,
  obtenerCatalogos,
  obtenerProceso,
  crearProceso,
  actualizarProceso,
  eliminarProceso,
  obtenerFichaTecnica,
} = require('../controllers/processController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { ROLES } = require('../models/User');

const router = express.Router();

// Todas las rutas de procesos requieren autenticación
router.use(protect);

/**
 * @route   GET /api/processes
 * @desc    Listado paginado con buscador por palabra clave, código o categoría (RF4)
 * @access  Privado - Cualquier rol
 */
router.get('/', listarProcesos);

/**
 * @route   GET /api/processes/meta
 * @desc    Catálogos (áreas, estados, criticidades, etiquetas) y contadores (RF4)
 * @access  Privado - Cualquier rol
 */
router.get('/meta', obtenerCatalogos);

/**
 * @route   GET /api/processes/:id
 * @desc    Detalle de un proceso e incremento del contador de consultas (RF6)
 * @access  Privado - Cualquier rol
 */
router.get('/:id', obtenerProceso);

/**
 * @route   GET /api/processes/:id/ficha
 * @desc    Datos de la ficha técnica para la descarga simulada en PDF (RF5)
 * @access  Privado - Cualquier rol
 */
router.get('/:id/ficha', obtenerFichaTecnica);

/**
 * @route   POST /api/processes
 * @desc    Registra un nuevo proceso (RF3)
 * @access  Privado - Administrador y Editor
 */
router.post('/', authorize(ROLES.ADMINISTRADOR, ROLES.EDITOR), crearProceso);

/**
 * @route   PUT /api/processes/:id
 * @desc    Actualiza un proceso existente (RF3)
 * @access  Privado - Administrador y Editor
 */
router.put('/:id', authorize(ROLES.ADMINISTRADOR, ROLES.EDITOR), actualizarProceso);

/**
 * @route   DELETE /api/processes/:id
 * @desc    Elimina un proceso (RF3)
 * @access  Privado - Administrador
 */
router.delete('/:id', authorize(ROLES.ADMINISTRADOR), eliminarProceso);

module.exports = router;
