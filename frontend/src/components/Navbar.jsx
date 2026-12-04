/**
 * ============================================================================
 *  Componente: Navbar
 * ----------------------------------------------------------------------------
 *  Barra de navegación institucional responsiva (Mobile First) con acceso al
 *  Dashboard, al Catálogo de procesos y a la sesión del usuario.
 * ============================================================================
 */

import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { claseRol } from '../utils/constants.js';

/**
 * Enlaces visibles en la barra de navegación.
 */
const enlaces = [
  { to: '/dashboard', etiqueta: 'Dashboard', soloAdministrador: true },
  { to: '/usuarios', etiqueta: 'Usuarios', soloAdministrador: true },
  { to: '/catalogo', etiqueta: 'Catálogo de Procesos' },
];

export default function Navbar() {
  const { usuario, logout, esAdministrador } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  /**
   * Cierra la sesión y regresa a la pantalla de login.
   */
  function manejarCierreSesion() {
    logout();
    navigate('/login', { replace: true });
  }

  const claseEnlace = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-bold uppercase tracking-wider transition-all ${
      isActive 
        ? 'bg-white text-design-dark shadow-md scale-105' 
        : 'text-white hover:text-design-accent'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-fluid-gradient shadow-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Identidad institucional */}
        <NavLink to="/dashboard" className="flex items-center gap-3 group">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-sm font-bold text-design-dark transition-transform group-hover:scale-110">
            TI
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-black text-white uppercase tracking-tighter sm:text-base">TI-Process Hub</span>
            <span className="hidden text-[10px] font-bold uppercase tracking-widest text-design-accent sm:block">
              CERTUS Institutional
            </span>
          </span>
        </NavLink>

        {/* Navegación de escritorio */}
        <nav className="hidden items-center gap-4 md:flex">
          {enlaces.filter((enlace) => !enlace.soloAdministrador || esAdministrador).map((enlace) => (
            <NavLink key={enlace.to} to={enlace.to} className={claseEnlace}>
              {enlace.etiqueta}
            </NavLink>
          ))}
        </nav>

        {/* Sesión del usuario */}
        <div className="hidden items-center gap-6 md:flex">
          {/* Botón de Cambio de Tema */}
          <button 
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:bg-white/20"
            title={isDark ? "Modo Claro" : "Modo Oscuro"}
          >
            {isDark ? (
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>

          <div className="text-right border-r border-white/20 pr-4">
            <p className="text-sm font-black text-white uppercase tracking-tighter">{usuario?.nombre}</p>
            <p className="text-[10px] font-bold text-design-accent uppercase tracking-widest">{usuario?.rol}</p>
          </div>
          <button 
            type="button" 
            onClick={manejarCierreSesion} 
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white hover:text-design-dark transition-all"
            title="Cerrar sesión"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>

        {/* Botón de menú móvil */}
        <button
          type="button"
          aria-label="Abrir menú de navegación"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-white hover:bg-certus-800 md:hidden"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            {menuAbierto ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Navegación móvil desplegable */}
      {menuAbierto && (
        <div className="border-t border-white/10 bg-fluid-gradient px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col gap-2">
            {enlaces.filter((enlace) => !enlace.soloAdministrador || esAdministrador).map((enlace) => (
              <NavLink
                key={enlace.to}
                to={enlace.to}
                className={claseEnlace}
                onClick={() => setMenuAbierto(false)}
              >
                {enlace.etiqueta}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-white/10 pt-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
                {usuario?.nombre?.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-black text-white uppercase tracking-tighter">{usuario?.nombre}</p>
                <p className="text-[10px] font-bold text-design-accent uppercase tracking-widest">{usuario?.rol}</p>
              </div>
            </div>
            <button 
              type="button" 
              onClick={manejarCierreSesion} 
              className="mt-4 w-full rounded-full border border-white/20 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-white hover:text-design-dark transition-all"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
