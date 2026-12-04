/**
 * ============================================================================
 *  TI-PROCESS HUB - Servidor principal (Backend)
 *  Escuela de Educación Superior CERTUS
 * ----------------------------------------------------------------------------
 *  Punto de entrada de la API REST construida con Node.js + Express + MongoDB.
 *  Responsabilidades:
 *    - Cargar variables de entorno (dotenv).
 *    - Conectar a MongoDB Atlas mediante Mongoose.
 *    - Configurar CORS, JSON body parser y rutas de la aplicación.
 *    - Centralizar el manejo de errores.
 * ============================================================================
 */

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Carga las variables definidas en el archivo .env
dotenv.config();

// Rutas de la aplicación
const authRoutes = require('./routes/authRoutes');
const processRoutes = require('./routes/processRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Middlewares personalizados
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

/* ---------------------------------------------------------------------------
 * 1. Configuración de CORS
 *    Se permite el acceso únicamente a los orígenes declarados en CORS_ORIGINS.
 * ------------------------------------------------------------------------- */
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Permite herramientas locales o si el origen está en la lista blanca (o si es '*')
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    credentials: true,
  })
);

/* ---------------------------------------------------------------------------
 * 2. Body parser
 * ------------------------------------------------------------------------- */
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

/* ---------------------------------------------------------------------------
 * 3. Ruta de salud (health check) para verificar que la API está en línea
 * ------------------------------------------------------------------------- */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'TI-Process Hub API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

/* ---------------------------------------------------------------------------
 * 4. Rutas de la API
 *    /api/auth      -> RF1 (autenticación institucional) y RF2 (roles/usuarios)
 *    /api/processes -> RF3 (CRUD), RF4 (buscador), RF5 (ficha técnica)
 *    /api/dashboard -> RF6 (métricas analíticas)
 * ------------------------------------------------------------------------- */
app.use('/api/auth', authRoutes);
app.use('/api/processes', processRoutes);
app.use('/api/dashboard', dashboardRoutes);

/* ---------------------------------------------------------------------------
 * 5. Middlewares de error (siempre al final de la cadena)
 * ------------------------------------------------------------------------- */
app.use(notFound);
app.use(errorHandler);

/* ---------------------------------------------------------------------------
 * 6. Conexión a MongoDB y arranque del servidor
 * ------------------------------------------------------------------------- */
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

/**
 * Establece la conexión con MongoDB Atlas y luego levanta el servidor HTTP.
 * Si la conexión falla, el proceso finaliza para evitar un servidor sin datos.
 */
async function startServer() {
  if (!MONGO_URI) {
    console.error('[ERROR] La variable MONGO_URI no está definida en el archivo .env');
    process.exit(1);
  }

  try {
    const connection = await mongoose.connect(MONGO_URI);
    console.log(`[OK] MongoDB conectado -> host: ${connection.connection.host}`);

    if (process.env.NODE_ENV !== 'production') {
      app.listen(PORT, () => {
        console.log(`[OK] TI-Process Hub API escuchando en http://localhost:${PORT}`);
        console.log(`[INFO] Health check disponible en http://localhost:${PORT}/api/health`);
      });
    }
  } catch (error) {
    console.error(`[ERROR] No se pudo conectar a MongoDB: ${error.message}`);
    process.exit(1);
  }
}

startServer();

// Exporta la app para pruebas automatizadas (supertest, jest, etc.)
module.exports = app;
