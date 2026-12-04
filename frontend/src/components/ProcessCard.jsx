/**
 * ============================================================================
 *  Componente: ProcessCard (RF3 / RF4)
 * ----------------------------------------------------------------------------
 *  Tarjeta resumen de un proceso dentro del catálogo. Expone las acciones
 *  disponibles según el rol del usuario autenticado.
 * ============================================================================
 */

import { claseEstado, formatearFecha } from '../utils/constants.js';

/**
 * @param {object} props
 * @param {object} props.proceso Documento del proceso.
 * @param {(proceso: object) => void} props.onVer Abre la ficha técnica (RF5).
 * @param {(proceso: object) => void} [props.onEditar] Abre el formulario de edición.
 * @param {(proceso: object) => void} [props.onEliminar] Elimina el proceso.
 * @param {boolean} [props.puedeEditar] Indica si el usuario puede editar (Administrador/Editor).
 * @param {boolean} [props.esAdministrador] Indica si el usuario puede eliminar.
 */
export default function ProcessCard({
  proceso,
  onVer,
  onEditar,
  onEliminar,
  puedeEditar = false,
  esAdministrador = false,
}) {
  return (
    <article className="card group flex h-full animate-fade-in flex-col overflow-hidden !rounded-2xl p-6 transition-all hover:-translate-y-1 hover:shadow-2xl dark:bg-[#0f0c29] dark:border-white/10">
      {/* Encabezado: código, área y estado */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="w-fit rounded-full bg-design-dark dark:bg-[#1a1640] px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white shadow-sm transition-colors duration-500">
            {proceso.codigo}
          </span>
          <p className="text-[10px] font-black uppercase tracking-widest text-design-accentDark dark:text-design-accent transition-colors duration-500">
            {proceso.area} · v{proceso.version}
          </p>
        </div>
        <span className={`${claseEstado(proceso.estado)} !rounded-full !px-3 !py-1 !text-[9px] !font-black !uppercase`}>
          {proceso.estado}
        </span>
      </div>

      {/* Título y descripción */}
      <h3 className="text-impact mt-4 line-clamp-2 text-lg leading-tight text-design-dark dark:text-white group-hover:text-design-accentDark dark:group-hover:text-design-accent transition-colors duration-500">
        {proceso.titulo}
      </h3>
      <p className="mt-3 line-clamp-3 flex-1 text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400 transition-colors duration-500">
        {proceso.descripcion}
      </p>

      {/* Etiquetas */}
      {proceso.etiquetas?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {proceso.etiquetas.slice(0, 3).map((etiqueta) => (
            <span key={etiqueta} className="rounded-full bg-slate-50 dark:bg-white/5 px-2 py-0.5 text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider transition-colors duration-500">
              #{etiqueta}
            </span>
          ))}
        </div>
      )}

      {/* Metadatos */}
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-50 dark:border-white/5 pt-4 text-[10px] transition-colors duration-500">
        <div>
          <dt className="font-black uppercase tracking-widest text-slate-300 dark:text-slate-600">Responsable</dt>
          <dd className="truncate font-bold text-slate-600 dark:text-slate-400">{proceso.responsable}</dd>
        </div>
        <div>
          <dt className="font-black uppercase tracking-widest text-slate-300 dark:text-slate-600">Consultas</dt>
          <dd className="font-black text-design-accentDark dark:text-design-accent">{proceso.consultas || 0} Vistas</dd>
        </div>
      </dl>

      {/* Acciones */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button 
          type="button" 
          onClick={() => onVer(proceso)} 
          className="btn-fluid !px-4 !py-2 !text-[10px] flex-1"
        >
          Ver Ficha
        </button>

        {puedeEditar && (
          <button 
            type="button" 
            onClick={() => onEditar(proceso)} 
            className="btn-fluid-outline dark:border-white/20 dark:text-white !px-4 !py-2 !text-[10px]"
          >
            Editar
          </button>
        )}

        {esAdministrador && (
          <button 
            type="button" 
            onClick={() => onEliminar(proceso)} 
            className="rounded-full bg-red-50 dark:bg-red-500/10 p-2 text-red-500 hover:bg-red-500 hover:text-white transition-all"
            title="Eliminar proceso"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    </article>
  );
}
