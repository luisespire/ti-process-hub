/**
 * ============================================================================
 *  Componente: DashboardCards (RF6)
 * ----------------------------------------------------------------------------
 *  Muestra las métricas principales del panel analítico en tarjetas responsivas.
 * ============================================================================
 */

/**
 * Configuración de las tarjetas del dashboard.
 * @param {object} resumen Métricas devueltas por el backend.
 * @returns {Array<object>} Lista de tarjetas a renderizar.
 */
function construirTarjetas(resumen) {
  return [
    {
      clave: 'total',
      etiqueta: 'Total de procesos',
      valor: resumen?.totalProcesos ?? 0,
      detalle: `${resumen?.documentosPorActualizar ?? 0} por actualizar`,
      color: 'bg-certus-800',
    },
    {
      clave: 'vigentes',
      etiqueta: 'Documentos vigentes',
      valor: resumen?.documentosVigentes ?? 0,
      detalle: `${resumen?.porcentajeVigencia ?? 0}% del catálogo`,
      color: 'bg-emerald-600',
    },
    {
      clave: 'porActualizar',
      etiqueta: 'Por actualizar',
      valor: resumen?.documentosPorActualizar ?? 0,
      detalle: 'Requieren revisión',
      color: 'bg-amber-500',
    },
    {
      clave: 'actividad',
      etiqueta: 'Consultas registradas',
      valor: resumen?.totalConsultas ?? 0,
      detalle: `${resumen?.totalDescargas ?? 0} descarga(s)`,
      color: 'bg-sky-600',
    },
  ];
}

/**
 * Tarjeta individual del dashboard.
 */
function Tarjeta({ etiqueta, valor, detalle, color }) {
  return (
    <div className="card animate-fade-in overflow-hidden">
      <div className="flex items-start justify-between p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{etiqueta}</p>
          <p className="mt-2 text-3xl font-bold text-certus-900 dark:text-white">{valor}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detalle}</p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${color} text-white`}>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 19h16M7 16V9m5 7V5m5 11v-4" />
          </svg>
        </span>
      </div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {object} props.resumen Métricas consolidadas del sistema.
 * @param {boolean} [props.cargando] Indica si las métricas se están cargando.
 */
export default function DashboardCards({ resumen, cargando = false }) {
  if (cargando) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((indice) => (
          <div key={indice} className="card animate-pulse p-5">
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-white/10" />
            <div className="mt-4 h-8 w-16 rounded bg-slate-200 dark:bg-white/10" />
            <div className="mt-3 h-3 w-20 rounded bg-slate-200 dark:bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  const tarjetas = construirTarjetas(resumen);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tarjetas.map((tarjeta) => (
        <Tarjeta key={tarjeta.clave} {...tarjeta} />
      ))}
    </div>
  );
}
