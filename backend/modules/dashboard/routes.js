const express = require('express');
const { protect, authorize } = require('../../middleware/authMiddleware');
const { ROLES } = require('../../models/User');
const controller = require('./controller');

// Exclusivo del Administrador (CU-06, CU-17, CU-18).
const router = express.Router();
const soloAdministrador = [protect, authorize(ROLES.ADMINISTRADOR)];

router.get('/metricas', ...soloAdministrador, controller.metricas);
router.get('/ranking', ...soloAdministrador, controller.ranking);

module.exports = router;
