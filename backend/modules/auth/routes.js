const express = require('express');
const { protect } = require('../../middleware/authMiddleware');
const { validarDominioInstitucional } = require('../../middleware/domainMiddleware');
const controller = require('./controller');

const router = express.Router();

// CU-01 y CU-07: acceso público con validación de dominio
router.post('/login', validarDominioInstitucional, controller.login);
router.get('/perfil', protect, controller.perfil);
router.get('/roles', protect, controller.roles);

module.exports = router;
