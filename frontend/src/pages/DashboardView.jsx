/**
 * ============================================================================
 *  Página: DashboardView (RF6 y RF2)
 * ----------------------------------------------------------------------------
 *  Panel analítico con métricas en tiempo real del repositorio de procesos y
 *  módulo de gestión de usuarios/roles para el rol Administrador.
 * ============================================================================
 */

import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import DashboardCards from '../components/DashboardCards.jsx';
import { ROLES, claseRol, claseEstado, formatearFecha } from '../utils/constants.js';

/**
 * Barra horizontal simple para representar distribuciones en porcentaje.
 */
function BarraProgreso({ etiqueta, valor, total, color = 'bg-design-accentDark' }) {
  const porcentaje = total > 0 ? Math.round((valor / total) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">{etiqueta}</span>
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          {valor} ({porcentaje}%)
        </span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/5 shadow-inner transition-colors duration-500">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  );
}

export default function DashboardView() {
  const { usuario, esAdministrador } = useAuth();
  const { isDark } = useTheme();

  const [metricas, setMetricas] = useState(null);
  const [cargandoMetricas, setCargandoMetricas] = useState(true);
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [formularioUsuario, setFormularioUsuario] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'Lector',
    cargo: '',
  });
  const [creandoUsuario, setCreandoUsuario] = useState(false);

  /* -------------------------------------------------------------------------
   *  Carga de métricas del dashboard (RF6)
   * ----------------------------------------------------------------------- */
  const cargarMetricas = useCallback(async () => {
    try {
      setCargandoMetricas(true);
      setError('');
      const { data } = await api.get('/dashboard/metricas');
      setMetricas(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargandoMetricas(false);
    }
  }, []);

  /* -------------------------------------------------------------------------
   *  Carga del listado de usuarios (solo Administrador - RF2)
   * ----------------------------------------------------------------------- */
  const cargarUsuarios = useCallback(async () => {
    if (!esAdministrador) return;

    try {
      setCargandoUsuarios(true);
      const { data } = await api.get('/auth/usuarios');
      setUsuarios(data.usuarios);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargandoUsuarios(false);
    }
  }, [esAdministrador]);

  useEffect(() => {
    cargarMetricas();
    cargarUsuarios();
  }, [cargarMetricas, cargarUsuarios]);

  /**
   * Registra un nuevo usuario institucional (RF1 + RF2).
   */
  async function crearUsuario(evento) {
    evento.preventDefault();
    setError('');
    setMensaje('');

    try {
      setCreandoUsuario(true);
      await api.post('/auth/register', formularioUsuario);
      setMensaje('Usuario registrado correctamente.');
      setFormularioUsuario({ nombre: '', email: '', password: '', rol: 'Lector', cargo: '' });
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreandoUsuario(false);
    }
  }

  /**
   * Cambia el rol de un usuario (RF2).
   */
  async function cambiarRol(idUsuario, rol) {
    setError('');
    setMensaje('');

    try {
      const { data } = await api.put(`/auth/usuarios/${idUsuario}/rol`, { rol });
      setMensaje(data.message);
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  }

  /**
   * Activa o desactiva el acceso de un usuario (RF2).
   */
  async function alternarEstado(usuarioObjetivo) {
    setError('');
    setMensaje('');

    try {
      const { data } = await api.put(`/auth/usuarios/${usuarioObjetivo._id}/estado`, {
        activo: !usuarioObjetivo.activo,
      });
      setMensaje(data.message);
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  }

  /**
   * Elimina un usuario previa confirmación (RF2).
   */
  async function eliminarUsuario(usuarioObjetivo) {
    const confirmado = window.confirm(
      `¿Confirma la eliminación del usuario ${usuarioObjetivo.email}? Esta acción no se puede deshacer.`
    );
    if (!confirmado) return;

    setError('');
    setMensaje('');

    try {
      const { data } = await api.delete(`/auth/usuarios/${usuarioObjetivo._id}`);
      setMensaje(data.message);
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  }

  const resumen = metricas?.resumen;
  const totalProcesos = resumen?.totalProcesos || 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Encabezado */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-impact text-4xl text-design-dark dark:text-white sm:text-5xl transition-colors duration-500">Dashboard <span className="text-design-accentDark dark:text-design-accent">Analítico</span></h1>
          <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors duration-500">
            Bienvenido(a), <strong className="text-design-accentDark dark:text-design-accent uppercase tracking-wider">{usuario?.nombre}</strong>.
          </p>
        </div>

        <button 
          type="button" 
          onClick={cargarMetricas} 
          className="btn-fluid-outline dark:border-white/20 dark:text-white px-6 py-2 text-xs"
        >
          Actualizar métricas
        </button>
      </header>

      {/* Avisos */}
      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm animate-fade-in dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}
      {mensaje && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 shadow-sm animate-fade-in dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          {mensaje}
        </div>
      )}

      {/* Tarjetas de métricas */}
      <section className="mt-8">
        <DashboardCards resumen={resumen} cargando={cargandoMetricas} />
      </section>

      {/* Métricas detalladas */}
      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Procesos más consultados (RF6) */}
        <div className="card overflow-hidden lg:col-span-2 dark:bg-[#0f0c29] dark:border-white/10 transition-colors duration-500">
          <div className="card-header bg-slate-50/50 dark:bg-white/5 border-b dark:border-white/10 transition-colors duration-500">
            <h2 className="text-impact text-lg text-design-dark dark:text-white">Procesos más consultados</h2>
            <span className="badge-neutral font-bold dark:bg-white/10 dark:text-white">TOP 5</span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-white/10">
              <thead className="bg-slate-50/80 dark:bg-white/5">
                <tr>
                  <th className="table-th text-design-medium dark:text-slate-400">Código</th>
                  <th className="table-th text-design-medium dark:text-slate-400">Proceso</th>
                  <th className="table-th text-design-medium dark:text-slate-400">Área</th>
                  <th className="table-th text-right text-design-medium dark:text-slate-400">Consultas</th>
                  <th className="table-th text-right text-design-medium dark:text-slate-400">Descargas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10 bg-white dark:bg-transparent transition-colors duration-500">
                {cargandoMetricas ? (
                  <tr>
                    <td className="table-td text-slate-400" colSpan={5}>
                      Cargando ranking…
                    </td>
                  </tr>
                ) : metricas?.topProcesos?.length ? (
                  metricas.topProcesos.map((proceso) => (
                    <tr key={proceso._id} className="hover:bg-design-accent/5 dark:hover:bg-white/5 transition-colors">
                      <td className="table-td font-black text-design-accentDark dark:text-design-accent">{proceso.codigo}</td>
                      <td className="table-td">
                        <span className="line-clamp-1 font-bold text-design-dark dark:text-white">{proceso.titulo}</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Versión {proceso.version}</span>
                      </td>
                      <td className="table-td">
                        <span className="badge-area bg-design-accent/10 dark:bg-design-accent/20 text-design-accentDark dark:text-design-accent">{proceso.area}</span>
                      </td>
                      <td className="table-td text-right font-black text-design-dark dark:text-white">{proceso.consultas}</td>
                      <td className="table-td text-right font-medium text-slate-500 dark:text-slate-400">{proceso.descargas}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="table-td text-slate-400 dark:text-slate-500" colSpan={5}>
                      Aún no hay consultas registradas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Distribución por área */}
        <div className="card overflow-hidden dark:bg-[#0f0c29] dark:border-white/10 transition-colors duration-500">
          <div className="card-header bg-slate-50/50 dark:bg-white/5 border-b dark:border-white/10 transition-colors duration-500">
            <h2 className="text-impact text-lg text-design-dark dark:text-white">Distribución por área</h2>
          </div>
          <div className="card-body space-y-6">
            {metricas?.porArea?.length ? (
              metricas.porArea.map((item) => (
                <BarraProgreso
                  key={item.area}
                  etiqueta={item.area}
                  valor={item.total}
                  total={totalProcesos}
                />
              ))
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500">Sin datos disponibles.</p>
            )}

            <div className="mt-2 rounded-2xl bg-fluid-gradient p-6 text-white shadow-lg">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-design-accent">
                Vigencia documental
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-black">{resumen?.porcentajeVigencia ?? 0}%</span>
                <span className="text-xs font-bold text-white/60">Óptimo</span>
              </div>
              <p className="mt-2 text-xs font-medium text-white/80">
                {resumen?.documentosVigentes ?? 0} de {totalProcesos} documentos vigentes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Actividad y últimos procesos */}
      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Actividad de los últimos 7 días */}
        <div className="card overflow-hidden lg:col-span-2 dark:bg-[#0f0c29] dark:border-white/10 transition-colors duration-500">
          <div className="card-header bg-slate-50/50 dark:bg-white/5 border-b dark:border-white/10 transition-colors duration-500">
            <h2 className="text-impact text-lg text-design-dark dark:text-white">
              Actividad Semanal
            </h2>
            <div className="flex gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-design-dark dark:bg-white" /> Visitas
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-design-accent" /> Descargas
              </span>
            </div>
          </div>

          <div className="card-body">
            <div className="flex h-56 items-end justify-between gap-3 pt-8">
              {metricas?.actividad?.length ? (
                metricas.actividad.map((dia) => {
                  const maximo = Math.max(...metricas.actividad.map((r) => r.total), 1);
                  const altVis = (dia.visualizaciones / maximo) * 100;
                  const altDes = (dia.descargas / maximo) * 100;

                  return (
                    <div key={dia.dia} className="group relative flex flex-1 flex-col items-center gap-3">
                      <div className="invisible absolute -top-14 z-20 flex flex-col items-center rounded-xl bg-design-dark dark:bg-[#1a1640] px-3 py-2 text-[10px] text-white shadow-2xl transition-all group-hover:visible group-hover:-top-16">
                        <span className="font-black border-b border-white/20 mb-1 pb-1 w-full text-center">{dia.dia}</span>
                        <div className="flex flex-col gap-1 w-full">
                          <span className="flex items-center justify-between gap-4">
                            <span className="text-design-accent">Visitas</span>
                            <span className="font-bold">{dia.visualizaciones}</span>
                          </span>
                          <span className="flex items-center justify-between gap-4">
                            <span className="text-amber-400">PDFs</span>
                            <span className="font-bold">{dia.descargas}</span>
                          </span>
                        </div>
                        <div className="absolute -bottom-1 h-2 w-2 rotate-45 bg-design-dark dark:bg-[#1a1640]" />
                      </div>

                      <span className="text-[10px] font-black text-slate-300 dark:text-slate-600 group-hover:text-design-accentDark dark:group-hover:text-design-accent transition-colors">
                        {dia.total}
                      </span>

                      <div className="relative flex h-36 w-full max-w-[40px] flex-col items-center justify-end overflow-hidden rounded-full bg-slate-50 dark:bg-white/5 shadow-inner transition-colors duration-500">
                        <div
                          className="w-full bg-design-accent transition-all duration-500 group-hover:brightness-110"
                          style={{ height: `${altDes}%` }}
                        />
                        <div
                          className="w-full bg-design-dark dark:bg-white/20 transition-all duration-500 group-hover:bg-design-medium dark:group-hover:bg-white/40"
                          style={{ height: `${altVis}%` }}
                        />
                      </div>

                      <span className="text-[10px] font-black uppercase tracking-tighter text-slate-500 dark:text-slate-400 group-hover:text-design-dark dark:group-hover:text-white">
                        {dia.dia.split('-')[2]}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm font-medium text-slate-400 dark:text-slate-500">
                  Sin actividad registrada.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Últimos procesos registrados */}
        <div className="card overflow-hidden dark:bg-[#0f0c29] dark:border-white/10 transition-colors duration-500">
          <div className="card-header bg-slate-50/50 dark:bg-white/5 border-b dark:border-white/10 transition-colors duration-500">
            <h2 className="text-impact text-lg text-design-dark dark:text-white">Últimos ingresos</h2>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-white/10">
            {metricas?.ultimosProcesos?.length ? (
              metricas.ultimosProcesos.map((proceso) => (
                <li key={proceso._id} className="group px-5 py-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-design-accentDark dark:text-design-accent">{proceso.codigo}</span>
                    <span className={`${claseEstado(proceso.estado)} !rounded-full !px-3 !py-0.5 !text-[9px] !font-black !uppercase`}>
                      {proceso.estado}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-1 text-sm font-bold text-design-dark dark:text-white group-hover:text-design-accentDark dark:group-hover:text-design-accent transition-colors">
                    {proceso.titulo}
                  </p>
                  <p className="mt-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">
                    {proceso.responsable} · {formatearFecha(proceso.createdAt)}
                  </p>
                </li>
              ))
            ) : (
              <li className="px-5 py-6 text-sm font-medium text-slate-400 dark:text-slate-500">Sin procesos registrados.</li>
            )}
          </ul>
        </div>
      </section>

      {/* Gestión de usuarios y roles (solo Administrador - RF2) */}
      {esAdministrador && (
        <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Listado de usuarios */}
          <div className="card overflow-hidden lg:col-span-2 dark:bg-[#0f0c29] dark:border-white/10 transition-colors duration-500">
            <div className="card-header bg-design-dark dark:bg-[#1a1640] text-white">
              <h2 className="text-impact text-lg !text-white">Control de Accesos</h2>
              <span className="text-[10px] font-black uppercase tracking-widest text-design-accent">{usuarios.length} ACTIVOS</span>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 dark:divide-white/10">
                <thead className="bg-slate-50 dark:bg-white/5">
                  <tr>
                    <th className="table-th text-design-medium dark:text-slate-400">Usuario</th>
                    <th className="table-th text-design-medium dark:text-slate-400">Privilegios</th>
                    <th className="table-th text-design-medium dark:text-slate-400">Estado</th>
                    <th className="table-th text-right text-design-medium dark:text-slate-400">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10 bg-white dark:bg-transparent transition-colors duration-500">
                  {cargandoUsuarios ? (
                    <tr>
                      <td className="table-td text-slate-400" colSpan={4}>
                        Cargando usuarios…
                      </td>
                    </tr>
                  ) : (
                    usuarios.map((usuarioItem) => (
                      <tr key={usuarioItem._id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                        <td className="table-td">
                          <p className="font-black text-design-dark dark:text-white uppercase tracking-tighter">{usuarioItem.nombre}</p>
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{usuarioItem.email}</p>
                        </td>
                        <td className="table-td">
                          <select
                            value={usuarioItem.rol}
                            onChange={(evento) => cambiarRol(usuarioItem._id, evento.target.value)}
                            disabled={usuarioItem._id === usuario?._id}
                            className="input !rounded-full py-1 text-[10px] font-black uppercase tracking-wider dark:bg-[#1a1640] dark:border-white/10 dark:text-white"
                          >
                            {ROLES.map((rol) => (
                              <option key={rol} value={rol}>
                                {rol}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="table-td">
                          <span className={`${usuarioItem.activo ? 'badge-vigente' : 'badge-obsoleto'} !rounded-full !px-3 !py-1 !text-[9px] !font-black !uppercase`}>
                            {usuarioItem.activo ? 'Vigente' : 'Suspendido'}
                          </span>
                        </td>
                        <td className="table-td">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => alternarEstado(usuarioItem)}
                              disabled={usuarioItem._id === usuario?._id}
                              className="btn-fluid-outline dark:border-white/20 dark:text-white !px-3 !py-1 !text-[9px]"
                            >
                              {usuarioItem.activo ? 'Suspender' : 'Activar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => eliminarUsuario(usuarioItem)}
                              disabled={usuarioItem._id === usuario?._id}
                              className="btn-danger !rounded-full !px-3 !py-1 !text-[9px] !font-black !uppercase"
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Alta de usuarios */}
          <div className="card overflow-hidden dark:bg-[#0f0c29] dark:border-white/10 transition-colors duration-500">
            <div className="card-header bg-design-accentDark dark:bg-design-accent text-white">
              <h2 className="text-impact text-lg !text-white">Nuevo Colaborador</h2>
            </div>

            <form onSubmit={crearUsuario} className="card-body space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500" htmlFor="nuevo-nombre">
                  Nombre completo
                </label>
                <input
                  id="nuevo-nombre"
                  className="input !rounded-xl mt-1 dark:bg-[#1a1640] dark:border-white/10 dark:text-white"
                  placeholder="Ej: Juan Pérez"
                  value={formularioUsuario.nombre}
                  onChange={(evento) =>
                    setFormularioUsuario({ ...formularioUsuario, nombre: evento.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500" htmlFor="nuevo-email">
                  E-mail institucional
                </label>
                <input
                  id="nuevo-email"
                  type="email"
                  className="input !rounded-xl mt-1 dark:bg-[#1a1640] dark:border-white/10 dark:text-white"
                  placeholder="usuario@certus.edu.pe"
                  value={formularioUsuario.email}
                  onChange={(evento) =>
                    setFormularioUsuario({ ...formularioUsuario, email: evento.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500" htmlFor="nuevo-password">
                  Password temporal
                </label>
                <input
                  id="nuevo-password"
                  type="password"
                  className="input !rounded-xl mt-1 dark:bg-[#1a1640] dark:border-white/10 dark:text-white"
                  minLength={6}
                  value={formularioUsuario.password}
                  onChange={(evento) =>
                    setFormularioUsuario({ ...formularioUsuario, password: evento.target.value })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500" htmlFor="nuevo-rol">
                    Rol
                  </label>
                  <select
                    id="nuevo-rol"
                    className="input !rounded-xl mt-1 dark:bg-[#1a1640] dark:border-white/10 dark:text-white"
                    value={formularioUsuario.rol}
                    onChange={(evento) =>
                      setFormularioUsuario({ ...formularioUsuario, rol: evento.target.value })
                    }
                  >
                    {ROLES.map((rol) => (
                      <option key={rol} value={rol}>
                        {rol}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500" htmlFor="nuevo-cargo">
                    Cargo
                  </label>
                  <input
                    id="nuevo-cargo"
                    className="input !rounded-xl mt-1 dark:bg-[#1a1640] dark:border-white/10 dark:text-white"
                    placeholder="Analista..."
                    value={formularioUsuario.cargo}
                    onChange={(evento) =>
                      setFormularioUsuario({ ...formularioUsuario, cargo: evento.target.value })
                    }
                  />
                </div>
              </div>

              <button type="submit" disabled={creandoUsuario} className="btn-fluid w-full mt-2">
                {creandoUsuario ? 'PROCESANDO…' : 'REGISTRAR AHORA'}
              </button>

              <p className="text-[9px] font-bold text-center text-slate-400 dark:text-slate-500 uppercase tracking-tighter">
                Acceso restringido a dominios @certus.edu.pe
              </p>
            </form>
          </div>
        </section>
      )}

      {/* Resumen de actividad del usuario actual */}
      <section className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-50 dark:bg-[#0f0c29] px-6 py-5 border border-slate-100 dark:border-white/10 transition-colors duration-500">
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-design-accent animate-pulse" />
          <p className="text-xs font-bold text-design-dark dark:text-white uppercase tracking-wider">
            Sesión activa en {usuario?.area || 'TI'}
          </p>
        </div>
        <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
          Última sincronización: {formatearFecha(new Date())}
        </p>
      </section>
    </div>
  );
}
