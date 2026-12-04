/**
 * ============================================================================
 *  Rutas: /api/dashboard
 * ----------------------------------------------------------------------------
 *  RF6: Dashboard Analítico con métricas en tiempo real.
 * ============================================================================
 */

const express = require('express');
const { obtenerMetricas, obtenerRanking } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { ROLES } = require('../models/User');

const router = express.Router();

// El dashboard es exclusivo del Administrador (CU-06, CU-17, CU-18)
router.use(protect, authorize(ROLES.ADMINISTRADOR));

/**
 * @route   GET /api/dashboard/metricas
 * @desc    Métricas consolidadas: totales, vigentes, por actualizar, áreas y actividad
 * @access  Privado - Administrador
 */
router.get('/metricas', obtenerMetricas);

/**
 * @route   GET /api/dashboard/ranking
 * @desc    Ranking de los procesos más consultados (RF6)
 * @access  Privado - Administrador
 */
router.get('/ranking', obtenerRanking);

module.exports = router;
