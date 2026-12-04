const express = require('express');
const { protect } = require('../../middleware/authMiddleware');
const controller = require('./controller');

const router = express.Router();

// Se monta bajo /api/processes. Ambos roles pueden consultar el catálogo.
router.get('/', protect, controller.listar); // CU-04, CU-08
router.get('/meta', protect, controller.catalogos); // opciones de filtros

module.exports = router;
