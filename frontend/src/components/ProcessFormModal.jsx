/**
 * ============================================================================
 *  Componente: ProcessFormModal (RF3)
 * ----------------------------------------------------------------------------
 *  Formulario modal para registrar y editar procesos. Permite administrar de
 *  forma dinámica los pasos operativos que componen la ficha técnica (RF5).
 * ============================================================================
 */

import { useEffect, useState } from 'react';
import api from '../services/api';
import { AREAS, CRITICIDADES, ESTADOS, parsearEtiquetas } from '../utils/constants.js';

/**
 * Estructura inicial del formulario para un proceso nuevo.
 */
function formularioVacio() {
  return {
    codigo: '',
    titulo: '',
    descripcion: '',
    objetivo: '',
    area: 'Técnicos',
    estado: 'Vigente',
    criticidad: 'Media',
    version: '1.0',
    responsable: '',
    areaResponsable: 'Tecnologías de la Información',
    etiquetas: '',
    fechaAprobacion: new Date().toISOString().slice(0, 10),
    fechaProximaRevision: '',
  };
}

/**
 * Convierte una fecha ISO en el formato admitido por <input type="date">.
 * @param {string|null} fecha Fecha original.
 * @returns {string}
 */
function fechaParaInput(fecha) {
  if (!fecha) return '';
  return new Date(fecha).toISOString().slice(0, 10);
}

/**
 * @param {object} props
 * @param {boolean} props.abierto Controla la visibilidad del modal.
 * @param {object|null} [props.proceso] Proceso a editar (null para crear uno nuevo).
 * @param {() => void} props.onCerrar Cierra el modal.
 * @param {(mensaje: string) => void} props.onGuardado Notifica el guardado exitoso.
 */
export default function ProcessFormModal({ abierto, proceso, onCerrar, onGuardado }) {
  const [formulario, setFormulario] = useState(formularioVacio());
  const [pasos, setPasos] = useState([]);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const esEdicion = Boolean(proceso?._id);

  /* -------------------------------------------------------------------------
   *  Se carga la información del proceso cuando el modal se abre en edición
   * ----------------------------------------------------------------------- */
  useEffect(() => {
    if (!abierto) return;

    setError('');

    if (proceso) {
      setFormulario({
        codigo: proceso.codigo || '',
        titulo: proceso.titulo || '',
        descripcion: proceso.descripcion || '',
        objetivo: proceso.objetivo || '',
        area: proceso.area || 'Técnicos',
        estado: proceso.estado || 'Vigente',
        criticidad: proceso.criticidad || 'Media',
        version: proceso.version || '1.0',
        responsable: proceso.responsable || '',
        areaResponsable: proceso.areaResponsable || 'Tecnologías de la Información',
        etiquetas: (proceso.etiquetas || []).join(', '),
        fechaAprobacion: fechaParaInput(proceso.fechaAprobacion),
        fechaProximaRevision: fechaParaInput(proceso.fechaProximaRevision),
      });

      setPasos(
        (proceso.pasos || []).map((paso, indice) => ({
          orden: paso.orden || indice + 1,
          titulo: paso.titulo || '',
          descripcion: paso.descripcion || '',
          responsable: paso.responsable || '',
        }))
      );
    } else {
      setFormulario(formularioVacio());
      setPasos([{ orden: 1, titulo: '', descripcion: '', responsable: '' }]);
    }
  }, [abierto, proceso]);

  /**
   * Actualiza un campo simple del formulario.
   */
  function cambiarCampo(campo, valor) {
    setFormulario((anterior) => ({ ...anterior, [campo]: valor }));
  }

  /**
   * Agrega un nuevo paso operativo al final de la lista.
   */
  function agregarPaso() {
    setPasos((anteriores) => [
      ...anteriores,
      { orden: anteriores.length + 1, titulo: '', descripcion: '', responsable: '' },
    ]);
  }

  /**
   * Elimina un paso y renumera los restantes.
   */
  function eliminarPaso(indice) {
    setPasos((anteriores) =>
      anteriores
        .filter((_, posicion) => posicion !== indice)
        .map((paso, posicion) => ({ ...paso, orden: posicion + 1 }))
    );
  }

  /**
   * Actualiza un campo de un paso específico.
   */
  function cambiarPaso(indice, campo, valor) {
    setPasos((anteriores) =>
      anteriores.map((paso, posicion) => (posicion === indice ? { ...paso, [campo]: valor } : paso))
    );
  }

  /**
   * Valida y envía la información al backend.
   */
  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError('');

    // Validaciones mínimas del lado del cliente
    if (!formulario.codigo || !formulario.titulo || !formulario.descripcion || !formulario.responsable) {
      setError('Complete los campos obligatorios: código, título, descripción y responsable.');
      return;
    }

    const pasosValidos = pasos.filter((paso) => paso.titulo && paso.descripcion);

    const payload = {
      ...formulario,
      etiquetas: parsearEtiquetas(formulario.etiquetas),
      fechaProximaRevision: formulario.fechaProximaRevision || null,
      pasos: pasosValidos.map((paso, indice) => ({ ...paso, orden: indice + 1 })),
    };

    try {
      setGuardando(true);

      if (esEdicion) {
        await api.put(`/processes/${proceso._id}`, payload);
        onGuardado(`Proceso ${payload.codigo} actualizado correctamente.`);
      } else {
        await api.post('/processes', payload);
        onGuardado(`Proceso ${payload.codigo} registrado correctamente.`);
      }

      onCerrar();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-certus-950/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl animate-scale-in flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl dark:bg-[#0f0c29]">
        <header className="flex items-center justify-between border-b border-slate-100 bg-certus-900 px-5 py-4">
          <h2 className="text-lg font-semibold text-white">
            {esEdicion ? `Editar proceso ${proceso.codigo}` : 'Registrar nuevo proceso'}
          </h2>
          <button
            type="button"
            aria-label="Cerrar formulario"
            onClick={onCerrar}
            className="rounded-lg p-1.5 text-certus-100 hover:bg-white/10 hover:text-white"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <form onSubmit={manejarEnvio} className="flex flex-1 flex-col overflow-hidden">
          <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {/* Mensaje de error */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                {error}
              </div>
            )}

            {/* Datos principales */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="codigo">
                  Código <span className="text-red-500">*</span>
                </label>
                <input
                  id="codigo"
                  className="input"
                  placeholder="TI-005"
                  value={formulario.codigo}
                  onChange={(evento) => cambiarCampo('codigo', evento.target.value.toUpperCase())}
                />
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Formato: TI-001, ADM-12, SEG-001</p>
              </div>

              <div>
                <label className="label" htmlFor="version">
                  Versión
                </label>
                <input
                  id="version"
                  className="input"
                  placeholder="1.0"
                  value={formulario.version}
                  onChange={(evento) => cambiarCampo('version', evento.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="label" htmlFor="titulo">
                  Título del proceso <span className="text-red-500">*</span>
                </label>
                <input
                  id="titulo"
                  className="input"
                  placeholder="Ej. Gestión de respaldos de base de datos"
                  value={formulario.titulo}
                  onChange={(evento) => cambiarCampo('titulo', evento.target.value)}
                />
              </div>

              <div>
                <label className="label" htmlFor="area">
                  Área (categoría) <span className="text-red-500">*</span>
                </label>
                <select
                  id="area"
                  className="input"
                  value={formulario.area}
                  onChange={(evento) => cambiarCampo('area', evento.target.value)}
                >
                  {AREAS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="estado">
                  Estado del documento
                </label>
                <select
                  id="estado"
                  className="input"
                  value={formulario.estado}
                  onChange={(evento) => cambiarCampo('estado', evento.target.value)}
                >
                  {ESTADOS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="criticidad">
                  Criticidad
                </label>
                <select
                  id="criticidad"
                  className="input"
                  value={formulario.criticidad}
                  onChange={(evento) => cambiarCampo('criticidad', evento.target.value)}
                >
                  {CRITICIDADES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="responsable">
                  Responsable <span className="text-red-500">*</span>
                </label>
                <input
                  id="responsable"
                  className="input"
                  placeholder="Ej. Administrador de Base de Datos"
                  value={formulario.responsable}
                  onChange={(evento) => cambiarCampo('responsable', evento.target.value)}
                />
              </div>

              <div>
                <label className="label" htmlFor="areaResponsable">
                  Área responsable
                </label>
                <input
                  id="areaResponsable"
                  className="input"
                  value={formulario.areaResponsable}
                  onChange={(evento) => cambiarCampo('areaResponsable', evento.target.value)}
                />
              </div>

              <div>
                <label className="label" htmlFor="fechaAprobacion">
                  Fecha de aprobación
                </label>
                <input
                  id="fechaAprobacion"
                  type="date"
                  className="input"
                  value={formulario.fechaAprobacion}
                  onChange={(evento) => cambiarCampo('fechaAprobacion', evento.target.value)}
                />
              </div>

              <div>
                <label className="label" htmlFor="fechaProximaRevision">
                  Próxima revisión
                </label>
                <input
                  id="fechaProximaRevision"
                  type="date"
                  className="input"
                  value={formulario.fechaProximaRevision}
                  onChange={(evento) => cambiarCampo('fechaProximaRevision', evento.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="label" htmlFor="descripcion">
                  Descripción <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="descripcion"
                  rows="3"
                  className="input"
                  placeholder="Describa el alcance del proceso…"
                  value={formulario.descripcion}
                  onChange={(evento) => cambiarCampo('descripcion', evento.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="label" htmlFor="objetivo">
                  Objetivo
                </label>
                <textarea
                  id="objetivo"
                  rows="2"
                  className="input"
                  placeholder="Resultado esperado del proceso…"
                  value={formulario.objetivo}
                  onChange={(evento) => cambiarCampo('objetivo', evento.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="label" htmlFor="etiquetas">
                  Etiquetas (separadas por coma)
                </label>
                <input
                  id="etiquetas"
                  className="input"
                  placeholder="red, backup, seguridad"
                  value={formulario.etiquetas}
                  onChange={(evento) => cambiarCampo('etiquetas', evento.target.value)}
                />
              </div>
            </div>

            {/* Pasos operativos (RF5) */}
            <section className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-certus-900 dark:text-white">
                  Pasos operativos ({pasos.length})
                </h3>
                <button type="button" onClick={agregarPaso} className="btn-secondary btn-sm">
                  + Agregar paso
                </button>
              </div>

              <div className="mt-3 space-y-3">
                {pasos.map((paso, indice) => (
                  <div key={`paso-${indice}`} className="rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                        Paso {indice + 1}
                      </span>
                      {pasos.length > 1 && (
                        <button
                          type="button"
                          onClick={() => eliminarPaso(indice)}
                          className="text-xs font-semibold text-red-600 hover:text-red-700"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>

                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        className="input sm:col-span-2"
                        placeholder="Título del paso"
                        value={paso.titulo}
                        onChange={(evento) => cambiarPaso(indice, 'titulo', evento.target.value)}
                      />
                      <textarea
                        className="input sm:col-span-2"
                        rows="2"
                        placeholder="Descripción de la actividad"
                        value={paso.descripcion}
                        onChange={(evento) => cambiarPaso(indice, 'descripcion', evento.target.value)}
                      />
                      <input
                        className="input sm:col-span-2"
                        placeholder="Responsable del paso (opcional)"
                        value={paso.responsable}
                        onChange={(evento) => cambiarPaso(indice, 'responsable', evento.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Acciones del formulario */}
          <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end dark:border-white/10 dark:bg-white/5">
            <button type="button" onClick={onCerrar} className="btn-outline">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="btn-primary">
              {guardando ? 'Guardando…' : esEdicion ? 'Actualizar proceso' : 'Registrar proceso'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
