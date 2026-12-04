/**
 * ============================================================================
 *  Pantalla de Usuarios y roles (solo Administrador)
 * ----------------------------------------------------------------------------
 *  CU-02 Control de accesos: listar, activar y suspender cuentas.
 *  CU-14 Editar usuario: cambiar nombre, correo, área y cargo.
 *  CU-15 Registrar usuario: alta de una cuenta institucional con su perfil.
 *  CU-16 Asignar rol: Lector o Administrador.
 * ============================================================================
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLES, claseRol, formatearFecha } from '../utils/constants.js';

const FORMULARIO_VACIO = { nombre: '', email: '', password: '', rol: 'Lector', cargo: '', area: '' };

export default function UsuariosView() {
  const { usuario } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [nuevo, setNuevo] = useState(FORMULARIO_VACIO);
  const [edicion, setEdicion] = useState(null); // usuario en edición (CU-14)

  const cargarUsuarios = useCallback(async () => {
    try {
      setCargando(true);
      const { data } = await api.get('/auth/usuarios', { params: { search: busqueda || undefined } });
      setUsuarios(data.usuarios);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [busqueda]);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  function avisar(texto) {
    setError('');
    setMensaje(texto);
  }

  // CU-15
  async function registrarUsuario(evento) {
    evento.preventDefault();
    try {
      const { data } = await api.post('/auth/register', nuevo);
      avisar(data.message);
      setNuevo(FORMULARIO_VACIO);
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  }

  // CU-14
  async function guardarEdicion(evento) {
    evento.preventDefault();
    try {
      const { nombre, email, area, cargo } = edicion;
      const { data } = await api.put(`/auth/usuarios/${edicion._id}`, { nombre, email, area, cargo });
      avisar(data.message);
      setEdicion(null);
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  }

  // CU-16
  async function cambiarRol(idUsuario, rol) {
    try {
      const { data } = await api.put(`/auth/usuarios/${idUsuario}/rol`, { rol });
      avisar(data.message);
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  }

  // CU-02
  async function alternarEstado(objetivo) {
    try {
      const { data } = await api.put(`/auth/usuarios/${objetivo._id}/estado`, { activo: !objetivo.activo });
      avisar(data.message);
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-impact text-4xl text-design-dark dark:text-white sm:text-5xl">
          Control de <span className="text-design-accentDark dark:text-design-accent">Accesos</span>
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
          Gestión de cuentas institucionales y perfiles (Lector y Administrador).
        </p>
      </header>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {mensaje && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{mensaje}</p>}

      <section className="glass-card space-y-4 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-impact text-lg">Usuarios registrados</h2>
          <input
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar por nombre o correo"
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm"
          />
        </div>

        {cargando ? (
          <p className="text-sm text-slate-500">Cargando usuarios...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-widest text-slate-500">
                  <th className="py-2">Nombre</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Último acceso</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {usuarios.map((item) => (
                  <tr key={item._id} className="border-t border-slate-200 dark:border-white/10">
                    <td className="py-2 font-semibold">{item.nombre}</td>
                    <td>{item.email}</td>
                    <td>
                      <select
                        value={item.rol}
                        disabled={item._id === usuario?._id}
                        onChange={(evento) => cambiarRol(item._id, evento.target.value)}
                        className={`${claseRol(item.rol)} rounded-full px-3 py-1 text-xs`}
                      >
                        {ROLES.map((rol) => (
                          <option key={rol} value={rol}>{rol}</option>
                        ))}
                      </select>
                    </td>
                    <td>{item.activo ? 'Activo' : 'Suspendido'}</td>
                    <td>{item.ultimoAcceso ? formatearFecha(item.ultimoAcceso) : 'Sin acceso'}</td>
                    <td className="space-x-2 whitespace-nowrap text-right">
                      <button type="button" onClick={() => setEdicion({ ...item })} className="btn-fluid-outline px-3 py-1 text-xs">
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => alternarEstado(item)}
                        disabled={item._id === usuario?._id}
                        className="btn-fluid-outline px-3 py-1 text-xs"
                      >
                        {item.activo ? 'Suspender' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {edicion && (
        <section className="glass-card space-y-4 p-6">
          <h2 className="text-impact text-lg">Editar usuario</h2>
          <form onSubmit={guardarEdicion} className="grid gap-3 sm:grid-cols-2">
            <input className="rounded-xl border px-4 py-2 text-sm" value={edicion.nombre} onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })} placeholder="Nombre" required />
            <input className="rounded-xl border px-4 py-2 text-sm" value={edicion.email} onChange={(e) => setEdicion({ ...edicion, email: e.target.value })} placeholder="correo@certus.edu.pe" required />
            <input className="rounded-xl border px-4 py-2 text-sm" value={edicion.area || ''} onChange={(e) => setEdicion({ ...edicion, area: e.target.value })} placeholder="Área" />
            <input className="rounded-xl border px-4 py-2 text-sm" value={edicion.cargo || ''} onChange={(e) => setEdicion({ ...edicion, cargo: e.target.value })} placeholder="Cargo" />
            <div className="flex gap-3 sm:col-span-2">
              <button type="submit" className="btn-fluid px-6 py-2 text-xs">Guardar cambios</button>
              <button type="button" onClick={() => setEdicion(null)} className="btn-fluid-outline px-6 py-2 text-xs">Cancelar</button>
            </div>
          </form>
        </section>
      )}

      <section className="glass-card space-y-4 p-6">
        <h2 className="text-impact text-lg">Registrar usuario institucional</h2>
        <form onSubmit={registrarUsuario} className="grid gap-3 sm:grid-cols-2">
          <input className="rounded-xl border px-4 py-2 text-sm" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} placeholder="Nombre completo" required />
          <input className="rounded-xl border px-4 py-2 text-sm" value={nuevo.email} onChange={(e) => setNuevo({ ...nuevo, email: e.target.value })} placeholder="correo@certus.edu.pe" required />
          <input className="rounded-xl border px-4 py-2 text-sm" type="password" value={nuevo.password} onChange={(e) => setNuevo({ ...nuevo, password: e.target.value })} placeholder="Contraseña inicial" required />
          <select className="rounded-xl border px-4 py-2 text-sm" value={nuevo.rol} onChange={(e) => setNuevo({ ...nuevo, rol: e.target.value })}>
            {ROLES.map((rol) => (
              <option key={rol} value={rol}>{rol}</option>
            ))}
          </select>
          <input className="rounded-xl border px-4 py-2 text-sm" value={nuevo.area} onChange={(e) => setNuevo({ ...nuevo, area: e.target.value })} placeholder="Área" />
          <input className="rounded-xl border px-4 py-2 text-sm" value={nuevo.cargo} onChange={(e) => setNuevo({ ...nuevo, cargo: e.target.value })} placeholder="Cargo" />
          <div className="sm:col-span-2">
            <button type="submit" className="btn-fluid px-6 py-2 text-xs">Registrar usuario</button>
          </div>
        </form>
      </section>
    </div>
  );
}
