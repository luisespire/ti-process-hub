/**
 * ============================================================================
 *  Componente: ProcessModal (RF5)
 * ----------------------------------------------------------------------------
 *  Ventana modal con la ficha técnica completa del proceso: datos generales,
 *  desglose de los pasos operativos y descarga simulada en PDF.
 * ============================================================================
 */

import { useEffect } from 'react';
import { claseEstado, formatearFecha } from '../utils/constants.js';

/**
 * @param {object} props
 * @param {boolean} props.abierto Controla la visibilidad del modal.
 * @param {object|null} props.proceso Proceso seleccionado.
 * @param {boolean} [props.cargando] Indica si se están cargando los detalles.
 * @param {boolean} [props.descargando] Indica si se está generando el PDF.
 * @param {() => void} props.onCerrar Cierra el modal.
 * @param {(proceso: object) => void} [props.onEditar] Abre el formulario de edición.
 * @param {(proceso: object) => void} props.onDescargar Genera la descarga del PDF.
 * @param {boolean} [props.puedeEditar] Permite mostrar la acción de edición.
 */
export default function ProcessModal({
  abierto,
  proceso,
  cargando = false,
  descargando = false,
  onCerrar,
  onEditar,
  onDescargar,
  puedeEditar = false,
}) {
  /* -------------------------------------------------------------------------
   *  Cierra el modal con la tecla Escape y bloquea el scroll del documento
   * ----------------------------------------------------------------------- */
  useEffect(() => {
    if (!abierto) return undefined;

    function manejarTecla(evento) {
      if (evento.key === 'Escape') onCerrar();
    }

    document.addEventListener('keydown', manejarTecla);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', manejarTecla);
      document.body.style.overflow = '';
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-certus-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-ficha"
      onClick={(evento) => {
        // Cierra el modal al hacer clic sobre el fondo
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl animate-scale-in flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl dark:bg-[#0f0c29]">
        {/* Encabezado */}
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 bg-certus-900 px-5 py-4">
          <div>
            <span className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-bold text-white">
              {proceso?.codigo || '—'}
            </span>
            <h2 id="titulo-ficha" className="mt-2 text-lg font-semibold text-white">
              {proceso?.titulo || 'Ficha técnica'}
            </h2>
            <p className="text-xs text-certus-200">
              {proceso?.area} · Versión {proceso?.version} · {proceso?.responsable}
            </p>
          </div>

          <button
            type="button"
            aria-label="Cerrar ficha técnica"
            onClick={onCerrar}
            className="rounded-lg p-1.5 text-certus-100 hover:bg-white/10 hover:text-white"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        {/* Contenido desplazable */}
        <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-5">
          {cargando ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((indice) => (
                <div key={indice} className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-white/10" />
              ))}
            </div>
          ) : (
            <>
              {/* Datos generales */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                  <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500">Estado</p>
                  <span className={`mt-1 ${claseEstado(proceso?.estado)}`}>{proceso?.estado}</span>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                  <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500">Criticidad</p>
                  <p className="mt-1 text-sm font-semibold text-certus-900 dark:text-white">{proceso?.criticidad}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                  <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500">Área responsable</p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{proceso?.areaResponsable}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                  <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500">Fecha de aprobación</p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{formatearFecha(proceso?.fechaAprobacion)}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                  <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500">Próxima revisión</p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {formatearFecha(proceso?.fechaProximaRevision)}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                  <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500">Consultas / Descargas</p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {proceso?.consultas ?? 0} / {proceso?.descargas ?? 0}
                  </p>
                </div>
              </div>

              {/* Descripción y objetivo */}
              <section className="mt-5">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Descripción
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{proceso?.descripcion}</p>
              </section>

              {proceso?.objetivo && (
                <section className="mt-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Objetivo
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{proceso.objetivo}</p>
                </section>
              )}

              {/* Pasos operativos (RF5) */}
              <section className="mt-5">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Pasos operativos ({proceso?.pasos?.length || 0})
                </h3>

                {proceso?.pasos?.length ? (
                  <ol className="mt-3 space-y-3">
                    {proceso.pasos
                      .slice()
                      .sort((a, b) => a.orden - b.orden)
                      .map((paso) => (
                        <li key={paso._id || paso.orden} className="flex gap-3 rounded-lg border border-slate-200 p-3 dark:border-white/10">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-certus-800 text-xs font-bold text-white">
                            {paso.orden}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-certus-900 dark:text-white">{paso.titulo}</p>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{paso.descripcion}</p>
                            {paso.responsable && (
                              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                Responsable: {paso.responsable}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                  </ol>
                ) : (
                  <p className="mt-2 text-sm italic text-slate-400 dark:text-slate-500">
                    Este proceso aún no tiene pasos operativos registrados.
                  </p>
                )}
              </section>

              {/* Etiquetas */}
              {proceso?.etiquetas?.length > 0 && (
                <section className="mt-5 flex flex-wrap gap-2">
                  {proceso.etiquetas.map((etiqueta) => (
                    <span key={etiqueta} className="badge-area">
                      #{etiqueta}
                    </span>
                  ))}
                </section>
              )}
            </>
          )}
        </div>

        {/* Pie de acciones */}
        <footer className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Documento institucional de uso interno — CERTUS
          </p>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onCerrar} className="btn-outline btn-sm">
              Cerrar
            </button>

            {puedeEditar && proceso && (
              <button type="button" onClick={() => onEditar(proceso)} className="btn-secondary btn-sm">
                Editar proceso
              </button>
            )}

            <button
              type="button"
              onClick={() => onDescargar(proceso)}
              disabled={!proceso || descargando || cargando}
              className="btn-primary btn-sm"
            >
              {descargando ? 'Generando PDF…' : 'Descargar ficha en PDF'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
