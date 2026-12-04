/**
 * ============================================================================
 *  TI-PROCESS HUB - Configuración de la aplicación Express
 *  Escuela de Educación Superior CERTUS
 * ----------------------------------------------------------------------------
 *  Monta cada módulo de dominio en su ruta. Los módulos viven en ./modules.
 * ============================================================================
 */
const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./modules/auth/routes');
const usuariosRoutes = require('./modules/usuarios/routes');
const catalogoRoutes = require('./modules/catalogo/routes');
const procesosRoutes = require('./modules/procesos/routes');
const fichasRoutes = require('./modules/fichas/routes');
const dashboardRoutes = require('./modules/dashboard/routes');
const reportesRoutes = require('./modules/reportes/routes');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'TI-Process Hub API',
    version: '2.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// Autenticación y usuarios (CU-01, CU-02, CU-07, CU-14, CU-15, CU-16)
app.use('/api/auth', authRoutes);
app.use('/api/auth', usuariosRoutes);

// Procesos, catálogo y fichas (CU-03 a CU-05, CU-08 a CU-13)
app.use('/api/processes', catalogoRoutes);
app.use('/api/processes', procesosRoutes);
app.use('/api/processes', fichasRoutes);

// Dashboard y reportes (CU-06, CU-17, CU-18, CU-19)
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reportes', reportesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
