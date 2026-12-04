const express = require('express');
const { protect, authorize } = require('../../middleware/authMiddleware');
const { validarDominioInstitucional } = require('../../middleware/domainMiddleware');
const { ROLES } = require('../../models/User');
const controller = require('./controller');

// Estas rutas se montan bajo /api/auth para mantener las direcciones que usa la interfaz.
const router = express.Router();
const soloAdministrador = [protect, authorize(ROLES.ADMINISTRADOR)];

router.post('/register', ...soloAdministrador, validarDominioInstitucional, controller.registrar); // CU-15
router.get('/usuarios', ...soloAdministrador, controller.listar); // CU-02
router.put('/usuarios/:id', ...soloAdministrador, controller.editar); // CU-14
router.put('/usuarios/:id/rol', ...soloAdministrador, controller.cambiarRol); // CU-16
router.put('/usuarios/:id/estado', ...soloAdministrador, controller.cambiarEstado); // CU-02

module.exports = router;
