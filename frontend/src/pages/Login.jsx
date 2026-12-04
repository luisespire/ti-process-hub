/**
 * ============================================================================
 *  Página: Login / Landing (Rediseño Visual Ajustado - RF1)
 * ----------------------------------------------------------------------------
 *  Pantalla de aterrizaje con estilo corporativo dinámico inspirado en la 
 *  imagen solicitada. Se han eliminado los elementos genéricos (Home, 
 *  Servicios, etc.) para centrarse exclusivamente en el TI-Process Hub.
 * ============================================================================
 */

import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { DOMINIO_INSTITUCIONAL } from '../utils/constants.js';

const REGEX_INSTITUCIONAL = new RegExp(`^[A-Za-z0-9._%+-]+@${DOMINIO_INSTITUCIONAL.replace('.', '\\.')}$`, 'i');

export default function Login() {
  const { login, autenticado } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const ubicacion = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  useEffect(() => {
    if (autenticado) {
      navigate(ubicacion.state?.desde || '/dashboard', { replace: true });
    }
  }, [autenticado, navigate, ubicacion.state?.desde]);

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError('');

    if (!REGEX_INSTITUCIONAL.test(email.trim())) {
      setError(`Acceso restringido: debe ingresar un correo institucional con el dominio @${DOMINIO_INSTITUCIONAL}.`);
      return;
    }

    if (!password) {
      setError('Ingrese su contraseña para continuar.');
      return;
    }

    try {
      setEnviando(true);
      await login(email.trim().toLowerCase(), password);
      navigate(ubicacion.state?.desde || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  // URL de imagen generada profesional
  const heroImageUrl = `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    'professional male software engineer working on a laptop in a modern office, city view background, sharp focus, high quality, realistic, business corporate style, cool blue tones'
  )}&image_size=portrait_4_3`;

  return (
    <div className="relative min-h-screen overflow-hidden bg-white dark:bg-[#0f0c29] font-sans text-slate-900 dark:text-white transition-colors duration-500">
      {/* 1. Cabecera Fluida Estilo Landing Page (RF1) */}
      <header className="relative w-full overflow-hidden bg-[#0f0c29]">
        {/* Fondo con formas orgánicas (Blobs) integradas */}
        <div className="absolute inset-0 z-0">
          <div className="absolute -left-[10%] -top-[20%] h-[150%] w-[120%] bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]"></div>
          
          {/* Formas fluidas decorativas (Blobs) */}
          <div className="absolute -left-[5%] top-[10%] h-[300px] w-[500px] animate-pulse rounded-full bg-blue-600/20 blur-[100px]"></div>
          <div className="absolute right-[10%] top-[0%] h-[400px] w-[600px] animate-pulse rounded-full bg-indigo-500/10 blur-[120px]" style={{ animationDelay: '2s' }}></div>
        </div>

        {/* Navegación Flotante */}
        <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-lg shadow-white/10">
              <span className="text-xl font-black text-[#0f0c29]">TI</span>
            </div>
            <span className="text-xl font-black tracking-tighter text-white uppercase">TI-Process Hub</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Botón de Cambio de Tema */}
            <button 
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20"
              title={isDark ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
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

            <button 
              onClick={() => setMostrarFormulario(true)}
              className="group relative overflow-hidden rounded-full bg-white/10 px-8 py-3 text-sm font-black uppercase tracking-widest text-white backdrop-blur-md transition-all hover:bg-white hover:text-[#0f0c29] hover:shadow-xl hover:shadow-white/10"
            >
              <span className="relative z-10">Iniciar Sesión</span>
            </button>
          </div>
        </nav>

        {/* Transición Orgánica (Ondas Fluidas) */}
        <div className="relative z-10 w-full leading-[0]">
          <svg
            viewBox="0 0 1440 320"
            className="h-[120px] w-full lg:h-[200px]"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              className="fill-white dark:fill-[#0f0c29] transition-colors duration-500"
              fillOpacity="1"
              d="M0,192L48,176C96,160,192,128,288,133.3C384,139,480,181,576,197.3C672,213,768,203,864,176C960,149,1056,107,1152,101.3C1248,96,1344,128,1392,144L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
            ></path>
            {/* Capa de sombra para profundidad */}
            <path
              fill="rgba(0,0,0,0.05)"
              d="M0,192L48,176C96,160,192,128,288,133.3C384,139,480,181,576,197.3C672,213,768,203,864,176C960,149,1056,107,1152,101.3C1248,96,1344,128,1392,144L1440,160L1440,170L0,170Z"
            ></path>
          </svg>
        </div>
      </header>

      {/* 3. Hero Section (Estructura Anterior: Texto Izquierda, Imagen Derecha) */}
      <main className="relative z-10 mx-auto flex max-w-7xl flex-col items-center px-6 pt-4 lg:flex-row lg:items-center lg:pt-0 pb-24">
        {/* Texto del Hero (Izquierda) */}
        <div className="relative z-20 w-full lg:w-1/2 text-left">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-design-accentDark dark:text-design-accent">CERTUS | TI-Process</p>
          <h1 className="text-impact mt-4 text-5xl leading-[0.9] text-design-dark dark:text-white sm:text-8xl">
            TI-PROCESS<br />
            <span className="text-design-accentDark dark:text-design-accent">HUB</span>
          </h1>
          <p className="mt-8 max-w-md text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400">
            Plataforma centralizada para la gestión de procesos técnicos, administrativos y de seguridad. 
            Optimiza la inducción y estandariza la documentación institucional de TI con una interfaz moderna y eficiente.
          </p>
          <div className="mt-12 flex flex-wrap gap-4">
            <button 
              onClick={() => setMostrarFormulario(true)}
              className="btn-fluid"
            >
              INGRESAR AHORA
            </button>
            <button className="btn-fluid-outline dark:border-white dark:text-white">
              SABER MÁS
            </button>
          </div>
        </div>

        {/* Imagen y Elementos Decorativos (Derecha) */}
        <div className="relative mt-16 flex w-full justify-center lg:mt-0 lg:w-1/2 lg:justify-end">
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl shadow-2xl lg:translate-x-12 transform hover:scale-[1.02] transition-transform duration-500">
            <img 
              src={heroImageUrl} 
              alt="TI Professional" 
              className="h-[550px] w-full object-cover grayscale-[0.3] hover:grayscale-0 transition-all duration-700"
            />
            {/* Texto decorativo sobre imagen */}
            <div className="absolute bottom-12 left-8 z-20">
              <h2 className="text-impact text-4xl text-white sm:text-5xl">
                PROCESOS<br />
                <span className="text-design-accent">TI</span>
              </h2>
              <div className="mt-4 h-1.5 w-20 bg-design-accent"></div>
            </div>
            {/* Overlay gradiente */}
            <div className="absolute inset-0 bg-gradient-to-t from-design-dark/90 via-transparent to-transparent"></div>
          </div>

          {/* Círculos flotantes decorativos */}
          <div className="absolute -right-10 top-20 -z-10 h-32 w-32 rounded-full bg-design-accent/10 blur-3xl"></div>
          <div className="absolute -bottom-10 left-0 -z-10 h-40 w-40 rounded-full bg-design-dark/5 blur-3xl"></div>
        </div>
      </main>

      {/* 4. Modal de Login (RF1) */}
      {mostrarFormulario && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-certus-950/80 p-4 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md animate-scale-in">
            <button 
              onClick={() => setMostrarFormulario(false)}
              className="absolute -right-4 -top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-500 shadow-lg hover:text-certus-800 dark:bg-[#1a1640] dark:text-slate-300 dark:hover:text-white"
            >
              ✕
            </button>
            
            <div className="card overflow-hidden">
              <div className="bg-certus-900 px-8 py-6 text-white text-center">
                <h2 className="text-xl font-bold !text-white">Acceso Institucional</h2>
                <p className="mt-1 text-xs text-certus-200">Exclusivo @{DOMINIO_INSTITUCIONAL}</p>
              </div>

              <div className="p-8">
                {error && (
                  <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                    {error}
                  </div>
                )}

                <form onSubmit={manejarEnvio} className="space-y-4">
                  <div>
                    <label className="label" htmlFor="email">Correo Institucional</label>
                    <input
                      id="email"
                      type="email"
                      className="input"
                      placeholder={`usuario@${DOMINIO_INSTITUCIONAL}`}
                      value={email}
                      onChange={(evento) => setEmail(evento.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="password">Contraseña</label>
                    <div className="relative">
                      <input
                        id="password"
                        type={mostrarPassword ? 'text' : 'password'}
                        className="input pr-16"
                        placeholder="••••••••"
                        value={password}
                        onChange={(evento) => setPassword(evento.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarPassword(!mostrarPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-certus-700 hover:text-certus-900 dark:text-design-accent dark:hover:text-white"
                      >
                        {mostrarPassword ? 'Ocultar' : 'Ver'}
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={enviando} className="btn-primary w-full py-3 text-sm font-bold uppercase tracking-wider">
                    {enviando ? 'Verificando...' : 'Entrar al Hub'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Decoración de fondo lateral */}
      <div className="absolute right-0 top-0 -z-10 h-screen w-1/3 bg-slate-50/50 dark:bg-white/5"></div>
    </div>
  );
}
