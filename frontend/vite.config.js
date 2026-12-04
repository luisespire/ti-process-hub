/**
 * ============================================================================
 *  Configuración de Vite (build tool del frontend)
 * ----------------------------------------------------------------------------
 *  - Plugin oficial de React (soporta React 19 con el runtime automático).
 *  - Servidor de desarrollo en el puerto 5173 con apertura automática.
 * ============================================================================
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    // Proxy opcional: permite consumir la API como /api sin problemas de CORS
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
