/**
 * ============================================================================
 *  Componente raíz: App (enrutamiento SPA)
 * ----------------------------------------------------------------------------
 *  Define la navegación de la aplicación de una sola página:
 *    /login      -> Autenticación institucional (RF1)
 *    /dashboard  -> Panel analítico y gestión de usuarios (RF6 / RF2)
 *    /catalogo   -> Catálogo, buscador y CRUD de procesos (RF3 / RF4 / RF5)
 * ============================================================================
 */

import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import UsuariosView from './pages/UsuariosView.jsx';
import Login from './pages/Login.jsx';
import DashboardView from './pages/DashboardView.jsx';
import CatalogView from './pages/CatalogView.jsx';

/**
 * Layout común de las vistas internas: barra de navegación + contenido.
 */
function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100 dark:bg-[#0a0817] transition-colors duration-500">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f0c29] py-4 transition-colors duration-500">
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          TI-Process Hub · Escuela de Educación Superior CERTUS · Dirección de Tecnologías de la
          Información
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Ruta pública */}
      <Route path="/login" element={<Login />} />

      {/* Rutas protegidas */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute rolesPermitidos={['Administrador']}>
            <Layout>
              <DashboardView />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/usuarios"
        element={
          <ProtectedRoute rolesPermitidos={['Administrador']}>
            <Layout>
              <UsuariosView />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/catalogo"
        element={
          <ProtectedRoute>
            <Layout>
              <CatalogView />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Redirecciones por defecto */}
      <Route path="/" element={<Navigate to="/catalogo" replace />} />
      <Route path="*" element={<Navigate to="/catalogo" replace />} />
    </Routes>
  );
}
