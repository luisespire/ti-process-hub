const express = require('express');
const { protect, authorize } = require('../../middleware/authMiddleware');
const { ROLES } = require('../../models/User');
const controller = require('./controller');

// CU-19: solo el Administrador genera reportes.
const router = express.Router();

router.get('/vigencia-consultas', protect, authorize(ROLES.ADMINISTRADOR), controller.vigenciaConsultas);

module.exports = router;
