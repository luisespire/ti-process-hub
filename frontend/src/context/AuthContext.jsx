/**
 * ============================================================================
 *  Contexto de autenticación (RF1 / RF2)
 * ----------------------------------------------------------------------------
 *  Gestiona la sesión del usuario en toda la SPA:
 *    - Inicio de sesión con validación del dominio @certus.edu.pe.
 *    - Persistencia del token JWT en localStorage.
 *    - Restauración y validación de la sesión al recargar la página.
 *    - Exposición de los permisos derivados del rol.
 * ============================================================================
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'tiph_token';
const USUARIO_KEY = 'tiph_usuario';

/**
 * Lee el usuario almacenado en localStorage de forma segura.
 * @returns {object|null}
 */
function leerUsuarioAlmacenado() {
  try {
    const crudo = localStorage.getItem(USUARIO_KEY);
    return crudo ? JSON.parse(crudo) : null;
  } catch {
    return null;
  }
}

/**
 * Proveedor del contexto de autenticación.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [usuario, setUsuario] = useState(() => leerUsuarioAlmacenado());
  const [cargando, setCargando] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  /* -------------------------------------------------------------------------
   *  Restauración de la sesión: valida el token contra el backend al montar
   * ----------------------------------------------------------------------- */
  useEffect(() => {
    let activo = true;

    async function validarSesion() {
      if (!token) {
        setCargando(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/perfil');
        if (activo) {
          setUsuario(data.usuario);
          localStorage.setItem(USUARIO_KEY, JSON.stringify(data.usuario));
        }
      } catch {
        // El interceptor de Axios ya limpia la sesión en caso de 401
        if (activo) {
          setToken(null);
          setUsuario(null);
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    validarSesion();
    return () => {
      activo = false;
    };
    // Se ejecuta una sola vez al montar el proveedor
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* -------------------------------------------------------------------------
   *  Inicio de sesión (RF1)
   * ----------------------------------------------------------------------- */
  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });

    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USUARIO_KEY, JSON.stringify(data.usuario));

    setToken(data.token);
    setUsuario(data.usuario);

    return data.usuario;
  }, []);

  /* -------------------------------------------------------------------------
   *  Cierre de sesión
   * ----------------------------------------------------------------------- */
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USUARIO_KEY);
    setToken(null);
    setUsuario(null);
  }, []);

  /* -------------------------------------------------------------------------
   *  Permisos derivados del rol (RF2)
   * ----------------------------------------------------------------------- */
  const value = useMemo(() => {
    const rol = usuario?.rol || null;

    return {
      token,
      usuario,
      cargando,
      autenticado: Boolean(token && usuario),
      rol,
      esAdministrador: rol === 'Administrador',
      puedeEditar: rol === 'Administrador' || rol === 'Editor',
      login,
      logout,
    };
  }, [token, usuario, cargando, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook de acceso al contexto de autenticación.
 * @returns {object} Sesión, permisos y acciones de autenticación.
 */
export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider.');
  }

  return contexto;
}

export default AuthContext;
