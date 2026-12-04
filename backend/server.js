/**
 * ============================================================================
 *  TI-PROCESS HUB - Punto de entrada del servidor
 *  Escuela de Educación Superior CERTUS
 * ----------------------------------------------------------------------------
 *  Carga la configuración, conecta a MongoDB Atlas y levanta la API.
 * ============================================================================
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = require('./app');

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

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
      });
    }
  } catch (error) {
    console.error(`[ERROR] No se pudo conectar a MongoDB: ${error.message}`);
    process.exit(1);
  }
}

startServer();

module.exports = app;
