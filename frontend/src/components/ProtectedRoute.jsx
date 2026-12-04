/**
 * ============================================================================
 *  Componente: ProtectedRoute (RF2)
 * ----------------------------------------------------------------------------
 *  Envuelve las rutas privadas de la SPA:
 *    - Redirige al login cuando no hay sesión activa.
 *    - Muestra un aviso cuando el rol del usuario no tiene permisos.
 * ============================================================================
 */

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * @param {object} props
 * @param {React.ReactNode} props.children Contenido protegido.
 * @param {string[]} [props.rolesPermitidos] Roles autorizados (opcional).
 */
export default function ProtectedRoute({ children, rolesPermitidos = [] }) {
  const { autenticado, cargando, rol } = useAuth();
  const ubicacion = useLocation();

  // Mientras se valida la sesión almacenada se evita un parpadeo en la interfaz
  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-certus-200 border-t-certus-800" />
          <p className="text-sm font-medium text-slate-600">Validando sesión institucional…</p>
        </div>
      </div>
    );
  }

  // RF1: sin sesión activa no se accede a ninguna vista interna
  if (!autenticado) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  }

  // RF2: control de acceso según el rol
  if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(rol)) {
    return (
      <div className="mx-auto mt-16 max-w-xl px-4">
        <div className="card border-amber-200 bg-amber-50 p-6 text-center">
          <h2 className="text-lg font-semibold text-amber-800">Acceso restringido</h2>
          <p className="mt-2 text-sm text-amber-700">
            Su rol actual (<strong>{rol}</strong>) no tiene permisos para acceder a este módulo.
            Solicite la ampliación de permisos al Administrador de TI.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
