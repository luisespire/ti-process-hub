const express = require('express');
const { protect, authorize } = require('../../middleware/authMiddleware');
const { ROLES } = require('../../models/User');
const controller = require('./controller');

// Se monta bajo /api/processes.
const router = express.Router();
const soloAdministrador = [protect, authorize(ROLES.ADMINISTRADOR)];

router.post('/', ...soloAdministrador, controller.crear); // CU-11
router.put('/:id', ...soloAdministrador, controller.actualizar); // CU-12, CU-13

module.exports = router;
