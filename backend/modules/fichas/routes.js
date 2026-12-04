const express = require('express');
const { protect } = require('../../middleware/authMiddleware');
const controller = require('./controller');

// Se monta bajo /api/processes. Ambos roles pueden ver y descargar fichas.
const router = express.Router();

router.get('/:id', protect, controller.ver); // CU-05, CU-09
router.get('/:id/ficha', protect, controller.descargar); // CU-10

module.exports = router;
