/**
 * ============================================================================
 *  Cliente HTTP centralizado (Axios)
 * ----------------------------------------------------------------------------
 *  - Define la URL base de la API.
 *  - Adjunta automáticamente el token JWT a cada petición.
 *  - Redirige al login cuando la sesión expira (HTTP 401).
 * ============================================================================
 */

import axios from 'axios';

// URL base de la API. Puede sobreescribirse con VITE_API_URL en un archivo .env
const API_URL = import.meta.env.VITE_API_URL || 'https://ti-process-hub-api.vercel.app/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

/* ---------------------------------------------------------------------------
 *  Interceptor de petición: agrega el token JWT almacenado en el navegador
 * ------------------------------------------------------------------------- */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tiph_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ---------------------------------------------------------------------------
 *  Interceptor de respuesta: normaliza los errores y gestiona el 401
 * ------------------------------------------------------------------------- */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido o expirado: se limpia la sesión y se vuelve al login
      localStorage.removeItem('tiph_token');
      localStorage.removeItem('tiph_usuario');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }

    // Mensaje legible para la interfaz
    const mensaje =
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'No se pudo conectar con el servidor. Verifique que el backend esté en ejecución.'
        : 'Ocurrió un error inesperado.');

    return Promise.reject(new Error(mensaje));
  }
);

export { API_URL };
export default api;
