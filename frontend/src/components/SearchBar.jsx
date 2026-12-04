/**
 * ============================================================================
 *  Componente: SearchBar (RF4)
 * ----------------------------------------------------------------------------
 *  Buscador inteligente con filtro reactivo en tiempo real (debounce de 350 ms)
 *  por palabra clave, código, etiqueta, área y estado del documento.
 * ============================================================================
 */

import { useEffect, useRef, useState } from 'react';
import { AREAS, ESTADOS } from '../utils/constants.js';

const RETARDO_DEBOUNCE = 350; // Milisegundos de espera antes de consultar la API

/**
 * @param {object} props
 * @param {(termino: string) => void} props.onBuscar Callback con el término de búsqueda.
 * @param {string} props.area Área seleccionada.
 * @param {(area: string) => void} props.onCambiarArea Callback de cambio de área.
 * @param {string} props.estado Estado seleccionado.
 * @param {(estado: string) => void} props.onCambiarEstado Callback de cambio de estado.
 * @param {number} [props.total] Cantidad de resultados encontrados.
 * @param {Array<{area: string, total: number}>} [props.porArea] Contadores por área.
 */
export default function SearchBar({
  onBuscar,
  area,
  onCambiarArea,
  estado,
  onCambiarEstado,
  total = 0,
  porArea = [],
}) {
  const [termino, setTermino] = useState('');
  const [sugerencias, setSugerencias] = useState([]);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const contenedorRef = useRef(null);

  /* -------------------------------------------------------------------------
   *  Filtro reactivo: se notifica al componente padre tras el debounce
   * ----------------------------------------------------------------------- */
  useEffect(() => {
    const temporizador = setTimeout(() => {
      onBuscar(termino.trim());
    }, RETARDO_DEBOUNCE);

    return () => clearTimeout(temporizador);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termino]);

  /* -------------------------------------------------------------------------
   *  Sugerencias rápidas construidas a partir de los códigos y áreas
   * ----------------------------------------------------------------------- */
  useEffect(() => {
    if (!termino.trim()) {
      setSugerencias([]);
      return;
    }

    const terminoNormalizado = termino.trim().toLowerCase();

    const sugerenciasArea = AREAS.filter((item) => item.toLowerCase().includes(terminoNormalizado)).map(
      (item) => ({ tipo: 'Área', valor: item })
    );

    const sugerenciasEstado = ESTADOS.filter((item) =>
      item.toLowerCase().includes(terminoNormalizado)
    ).map((item) => ({ tipo: 'Estado', valor: item }));

    setSugerencias([...sugerenciasArea, ...sugerenciasEstado].slice(0, 5));
  }, [termino]);

  /* -------------------------------------------------------------------------
   *  Cierre de sugerencias al hacer clic fuera del buscador
   * ----------------------------------------------------------------------- */
  useEffect(() => {
    function manejarClicExterno(evento) {
      if (contenedorRef.current && !contenedorRef.current.contains(evento.target)) {
        setMostrarSugerencias(false);
      }
    }

    document.addEventListener('mousedown', manejarClicExterno);
    return () => document.removeEventListener('mousedown', manejarClicExterno);
  }, []);

  /**
   * Aplica una sugerencia seleccionada (área o estado) al filtro correspondiente.
   */
  function aplicarSugerencia(sugerencia) {
    if (sugerencia.tipo === 'Área') {
      onCambiarArea(sugerencia.valor);
    } else {
      onCambiarEstado(sugerencia.valor);
    }
    setTermino('');
    setMostrarSugerencias(false);
  }

  /**
   * Limpia todos los filtros aplicados.
   */
  function limpiarFiltros() {
    setTermino('');
    onCambiarArea('');
    onCambiarEstado('');
    onBuscar('');
  }

  const hayFiltrosActivos = Boolean(termino || area || estado);

  return (
    <section className="card !rounded-2xl p-5 sm:p-6 shadow-xl border-slate-50 dark:border-white/10">
      <div className="flex flex-col gap-6">
        {/* Campo de búsqueda con sugerencias */}
        <div ref={contenedorRef} className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-design-accentDark">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
            </svg>
          </span>

          <input
            type="search"
            value={termino}
            onChange={(evento) => {
              setTermino(evento.target.value);
              setMostrarSugerencias(true);
            }}
            onFocus={() => setMostrarSugerencias(true)}
            placeholder="Buscar por palabra clave, código, etiqueta o responsable…"
            aria-label="Buscador de procesos"
            className="input !rounded-full !pl-12 !pr-12 !py-3 !text-base !font-medium !shadow-sm focus:!ring-design-accent/30"
          />

          {termino && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => setTermino('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-design-dark dark:text-slate-500 dark:hover:text-white transition-colors"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </button>
          )}

          {/* Sugerencias de área/estado mientras se escribe */}
          {mostrarSugerencias && sugerencias.length > 0 && (
            <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl animate-scale-in dark:border-white/10 dark:bg-[#1a1640]">
              {sugerencias.map((sugerencia) => (
                <li key={`${sugerencia.tipo}-${sugerencia.valor}`}>
                  <button
                    type="button"
                    onClick={() => aplicarSugerencia(sugerencia)}
                    className="flex w-full items-center justify-between px-6 py-3 text-left text-sm font-bold text-design-dark hover:bg-design-accent/5 transition-colors dark:text-white dark:hover:bg-white/10"
                  >
                    <span>{sugerencia.valor}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 dark:text-slate-500">{sugerencia.tipo}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Filtros por categoría */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-2 block ml-1" htmlFor="filtro-area">
              Filtrar por Área
            </label>
            <select
              id="filtro-area"
              value={area}
              onChange={(evento) => onCambiarArea(evento.target.value)}
              className="input !rounded-xl !py-2.5 !font-bold text-design-dark dark:text-white"
            >
              <option value="">Todas las áreas</option>
              {AREAS.map((item) => {
                const contador = porArea.find((registro) => registro.area === item)?.total;
                return (
                  <option key={item} value={item}>
                    {item}
                    {contador !== undefined ? ` (${contador})` : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-2 block ml-1" htmlFor="filtro-estado">
              Estado Documental
            </label>
            <select
              id="filtro-estado"
              value={estado}
              onChange={(evento) => onCambiarEstado(evento.target.value)}
              className="input !rounded-xl !py-2.5 !font-bold text-design-dark dark:text-white"
            >
              <option value="">Todos los estados</option>
              {ESTADOS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-1 ml-1">Resultados</span>
              <p className="text-2xl font-black text-design-dark dark:text-white leading-none">
                {total}
              </p>
            </div>
            {hayFiltrosActivos && (
              <button 
                type="button" 
                onClick={limpiarFiltros} 
                className="btn-fluid-outline !px-4 !py-2 !text-[10px] !rounded-xl"
              >
                Limpiar Filtros
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
