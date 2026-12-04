/**
 * ============================================================================
 *  Rutas: /api/dashboard
 * ----------------------------------------------------------------------------
 *  RF6: Dashboard Analítico con métricas en tiempo real.
 * ============================================================================
 */

const express = require('express');
const { obtenerMetricas, obtenerRanking } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// El dashboard es información interna: requiere sesión activa
router.use(protect);

/**
 * @route   GET /api/dashboard/metricas
 * @desc    Métricas consolidadas: totales, vigentes, por actualizar, áreas y actividad
 * @access  Privado - Cualquier rol
 */
router.get('/metricas', obtenerMetricas);

/**
 * @route   GET /api/dashboard/ranking
 * @desc    Ranking de los procesos más consultados (RF6)
 * @access  Privado - Cualquier rol
 */
router.get('/ranking', obtenerRanking);

module.exports = router;
