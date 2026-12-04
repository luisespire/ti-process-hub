/**
 * ============================================================================
 *  Página: CatalogView (RF3, RF4 y RF5)
 * ----------------------------------------------------------------------------
 *  Catálogo de procesos con buscador inteligente, filtros por categoría,
 *  visualización de la ficha técnica y descarga simulada en PDF.
 * ============================================================================
 */

import { useCallback, useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import api from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import SearchBar from '../components/SearchBar.jsx';
import ProcessCard from '../components/ProcessCard.jsx';
import ProcessModal from '../components/ProcessModal.jsx';
import ProcessFormModal from '../components/ProcessFormModal.jsx';
import { formatearFecha } from '../utils/constants.js';

const LIMITE_POR_PAGINA = 9;

export default function CatalogView() {
  const { puedeEditar, esAdministrador } = useAuth();
  const { isDark } = useTheme();

  const [procesos, setProcesos] = useState([]);
  const [meta, setMeta] = useState({ porArea: [], etiquetas: [] });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Estado de los filtros (RF4)
  const [busqueda, setBusqueda] = useState('');
  const [area, setArea] = useState('');
  const [estado, setEstado] = useState('');
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);

  // Estado de los modales
  const [modalFicha, setModalFicha] = useState({ abierto: false, proceso: null, cargando: false });
  const [modalFormulario, setModalFormulario] = useState({ abierto: false, proceso: null });
  const [generandoPdf, setGenerandoPdf] = useState(false);

  /* -------------------------------------------------------------------------
   *  Consulta del catálogo con filtros y paginación
   * ----------------------------------------------------------------------- */
  const cargarProcesos = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const { data } = await api.get('/processes', {
        params: {
          search: busqueda || undefined,
          area: area || undefined,
          estado: estado || undefined,
          page: pagina,
          limit: LIMITE_POR_PAGINA,
        },
      });

      setProcesos(data.procesos);
      setTotal(data.total);
      setTotalPaginas(data.totalPaginas);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [busqueda, area, estado, pagina]);

  /* -------------------------------------------------------------------------
   *  Catálogos para los filtros (áreas, estados y etiquetas disponibles)
   * ----------------------------------------------------------------------- */
  const cargarCatalogos = useCallback(async () => {
    try {
      const { data } = await api.get('/processes/meta');
      setMeta({ porArea: data.porArea, etiquetas: data.etiquetas });
    } catch {
      // Los catálogos son complementarios: no bloquean el catálogo principal
    }
  }, []);

  useEffect(() => {
    cargarProcesos();
  }, [cargarProcesos]);

  useEffect(() => {
    cargarCatalogos();
  }, [cargarCatalogos]);

  // Al cambiar cualquier filtro se vuelve a la primera página
  useEffect(() => {
    setPagina(1);
  }, [busqueda, area, estado]);

  /**
   * Muestra un mensaje temporal de confirmación.
   */
  function notificar(texto) {
    setMensaje(texto);
    setTimeout(() => setMensaje(''), 4000);
  }

  /* -------------------------------------------------------------------------
   *  RF5: apertura de la ficha técnica con los datos completos del proceso
   * ----------------------------------------------------------------------- */
  async function abrirFicha(proceso) {
    setModalFicha({ abierto: true, proceso, cargando: true });

    try {
      const { data } = await api.get(`/processes/${proceso._id}`);
      const procesoActualizado = data.proceso;

      // Actualizar el modal
      setModalFicha({ abierto: true, proceso: procesoActualizado, cargando: false });

      // Sincronizar el estado local de procesos para que la tarjeta refleje la nueva vista
      setProcesos((actuales) =>
        actuales.map((p) => (p._id === procesoActualizado._id ? procesoActualizado : p))
      );
    } catch (err) {
      setModalFicha({ abierto: false, proceso: null, cargando: false });
      setError(err.message);
    }
  }

  function cerrarFicha() {
    setModalFicha({ abierto: false, proceso: null, cargando: false });
  }

  /* -------------------------------------------------------------------------
   *  RF5: descarga simulada en PDF de la ficha técnica
   * ----------------------------------------------------------------------- */
  async function descargarFicha(proceso) {
    if (!proceso) return;

    try {
      setGenerandoPdf(true);

      // El backend registra la descarga y devuelve la información consolidada
      const { data } = await api.get(`/processes/${proceso._id}/ficha`);
      const ficha = data.ficha;

      // Sincronizar el estado local de procesos para que la tarjeta refleje la nueva descarga
      setProcesos((actuales) =>
        actuales.map((p) =>
          p._id === proceso._id ? { ...p, descargas: ficha.descargas } : p
        )
      );

      // Si el modal está abierto con este mismo proceso, actualizarlo también
      setModalFicha((actual) =>
        actual.proceso?._id === proceso._id
          ? { ...actual, proceso: { ...actual.proceso, descargas: ficha.descargas } }
          : actual
      );

      // Crear instancia de jsPDF
      const doc = new jsPDF();
      const margin = 15;
      let y = 20;

      // Encabezado institucional
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(30, 58, 138); // certus-800
      doc.text('ESCUELA DE EDUCACIÓN SUPERIOR CERTUS', margin, y);
      y += 8;
      doc.setFontSize(12);
      doc.text('DIRECCIÓN DE TECNOLOGÍAS DE LA INFORMACIÓN', margin, y);
      y += 8;
      doc.setFontSize(11);
      doc.text('TI-PROCESS HUB - FICHA TÉCNICA DE PROCESO', margin, y);
      y += 4;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, y, 210 - margin, y);
      y += 10;

      // Información básica
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      const datosBasicos = [
        ['Código:', ficha.codigo],
        ['Título:', ficha.titulo],
        ['Área:', ficha.area],
        ['Estado:', ficha.estado],
        ['Criticidad:', ficha.criticidad],
        ['Versión:', ficha.version],
        ['Responsable:', ficha.responsable],
        ['Área responsable:', ficha.areaResponsable],
        ['Aprobación:', formatearFecha(ficha.fechaAprobacion)],
        ['Próxima revisión:', formatearFecha(ficha.fechaProximaRevision)],
      ];

      datosBasicos.forEach(([label, value]) => {
        doc.setFont('helvetica', 'bold');
        doc.text(label, margin, y);
        doc.setFont('helvetica', 'normal');
        doc.text(String(value || '—'), margin + 40, y);
        y += 6;
      });

      y += 4;
      doc.line(margin, y, 210 - margin, y);
      y += 10;

      // Descripción y Objetivo
      doc.setFont('helvetica', 'bold');
      doc.text('DESCRIPCIÓN:', margin, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      const descLines = doc.splitTextToSize(ficha.descripcion || '—', 180);
      doc.text(descLines, margin, y);
      y += descLines.length * 5 + 6;

      doc.setFont('helvetica', 'bold');
      doc.text('OBJETIVO:', margin, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      const objLines = doc.splitTextToSize(ficha.objetivo || '—', 180);
      doc.text(objLines, margin, y);
      y += objLines.length * 5 + 10;

      // Pasos Operativos
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(`PASOS OPERATIVOS (${ficha.pasos?.length || 0})`, margin, y);
      y += 8;
      doc.setFontSize(10);

      if (ficha.pasos?.length) {
        ficha.pasos
          .slice()
          .sort((a, b) => a.orden - b.orden)
          .forEach((paso) => {
            // Verificar si necesitamos una nueva página
            if (y > 270) {
              doc.addPage();
              y = 20;
            }
            doc.setFont('helvetica', 'bold');
            doc.text(`${paso.orden}. ${paso.titulo}`, margin, y);
            y += 5;
            doc.setFont('helvetica', 'normal');
            const stepDesc = doc.splitTextToSize(paso.descripcion || '', 170);
            doc.text(stepDesc, margin + 5, y);
            y += stepDesc.length * 5 + 2;
            if (paso.responsable) {
              doc.setFont('helvetica', 'italic');
              doc.text(`Responsable: ${paso.responsable}`, margin + 5, y);
              y += 5;
            }
            y += 4;
          });
      } else {
        doc.setFont('helvetica', 'normal');
        doc.text('Sin pasos registrados.', margin, y);
        y += 10;
      }

      // Pie de página
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      y += 5;
      doc.line(margin, y, 210 - margin, y);
      y += 8;
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Documento generado por: ${ficha.generadoPor}`, margin, y);
      y += 4;
      doc.text(`Fecha de generación: ${new Date(ficha.generadoEl).toLocaleString('es-PE')}`, margin, y);
      y += 4;
      doc.text('Documento de uso interno - Prohibida su distribución externa.', margin, y);

      // Descargar PDF real
      doc.save(`${ficha.codigo}-ficha-tecnica.pdf`);

      notificar(`Ficha ${ficha.codigo} descargada correctamente en formato PDF.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerandoPdf(false);
    }
  }

  /* -------------------------------------------------------------------------
   *  RF3: eliminación de un proceso (solo Administrador)
   * ----------------------------------------------------------------------- */
  async function eliminarProceso(proceso) {
    const confirmado = window.confirm(
      `¿Confirma la eliminación del proceso ${proceso.codigo} - ${proceso.titulo}?`
    );
    if (!confirmado) return;

    try {
      await api.delete(`/processes/${proceso._id}`);
      notificar(`Proceso ${proceso.codigo} eliminado correctamente.`);
      cerrarFicha();
      cargarProcesos();
      cargarCatalogos();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Encabezado */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-impact text-4xl text-design-dark dark:text-white sm:text-5xl transition-colors duration-500">Catálogo de <span className="text-design-accentDark dark:text-design-accent">Procesos</span></h1>
          <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors duration-500">
            Repositorio centralizado de manuales técnicos, administrativos y de seguridad.
          </p>
        </div>

        {puedeEditar && (
          <button
            type="button"
            onClick={() => setModalFormulario({ abierto: true, proceso: null })}
            className="btn-fluid self-start sm:self-auto"
          >
            + Nuevo proceso
          </button>
        )}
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

      {/* Buscador inteligente y filtros (RF4) */}
      <section className="mt-8">
        <SearchBar
          onBuscar={setBusqueda}
          area={area}
          onCambiarArea={setArea}
          estado={estado}
          onCambiarEstado={setEstado}
          total={total}
          porArea={meta.porArea}
        />
      </section>

      {/* Etiquetas disponibles */}
      {meta.etiquetas?.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Tendencias:</span>
          <div className="flex flex-wrap gap-2">
            {meta.etiquetas.slice(0, 12).map((etiqueta) => (
              <button
                key={etiqueta}
                type="button"
                onClick={() => setBusqueda(etiqueta)}
                className="rounded-full bg-slate-100 dark:bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 hover:bg-design-accent/10 dark:hover:bg-white/10 hover:text-design-accentDark dark:hover:text-white transition-colors"
              >
                #{etiqueta}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Resultados */}
      <section className="mt-8">
        {cargando ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((indice) => (
              <div key={indice} className="card h-72 animate-pulse bg-slate-50 dark:bg-white/5 rounded-2xl" />
            ))}
          </div>
        ) : procesos.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {procesos.map((proceso) => (
              <ProcessCard
                key={proceso._id}
                proceso={proceso}
                onVer={abrirFicha}
                onEditar={(item) => setModalFormulario({ abierto: true, proceso: item })}
                onEliminar={eliminarProceso}
                puedeEditar={puedeEditar}
                esAdministrador={esAdministrador}
              />
            ))}
          </div>
        ) : (
          <div className="card rounded-2xl p-16 text-center border-dashed border-2 dark:bg-[#0f0c29] dark:border-white/10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 dark:bg-white/5 text-slate-300 dark:text-slate-600">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <p className="mt-4 text-impact text-lg text-design-dark dark:text-white">Sin coincidencias</p>
            <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
              Intente con otros términos o limpie los filtros.
            </p>
            <button 
              onClick={() => { setBusqueda(''); setArea(''); setEstado(''); }}
              className="mt-6 text-xs font-black uppercase tracking-widest text-design-accentDark dark:text-design-accent hover:underline"
            >
              Limpiar búsqueda
            </button>
          </div>
        )}
      </section>

      {/* Paginación */}
      {totalPaginas > 1 && (
        <nav className="mt-12 flex items-center justify-center gap-4" aria-label="Paginación del catálogo">
          <button
            type="button"
            onClick={() => setPagina((valor) => Math.max(valor - 1, 1))}
            disabled={pagina === 1}
            className="btn-fluid-outline dark:border-white/20 dark:text-white !px-4 !py-2 !text-[10px] disabled:opacity-30"
          >
            ← Anterior
          </button>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Página</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-design-dark dark:bg-[#1a1640] text-xs font-black text-white shadow-lg">
              {pagina}
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">de {totalPaginas}</span>
          </div>

          <button
            type="button"
            onClick={() => setPagina((valor) => Math.min(valor + 1, totalPaginas))}
            disabled={pagina === totalPaginas}
            className="btn-fluid-outline dark:border-white/20 dark:text-white !px-4 !py-2 !text-[10px] disabled:opacity-30"
          >
            Siguiente →
          </button>
        </nav>
      )}

      {/* Ficha técnica (RF5) */}
      <ProcessModal
        abierto={modalFicha.abierto}
        proceso={modalFicha.proceso}
        cargando={modalFicha.cargando}
        descargando={generandoPdf}
        onCerrar={cerrarFicha}
        onEditar={(proceso) => {
          cerrarFicha();
          setModalFormulario({ abierto: true, proceso });
        }}
        onDescargar={descargarFicha}
        puedeEditar={puedeEditar}
      />

      {/* Formulario de creación / edición (RF3) */}
      <ProcessFormModal
        abierto={modalFormulario.abierto}
        proceso={modalFormulario.proceso}
        onCerrar={() => setModalFormulario({ abierto: false, proceso: null })}
        onGuardado={(texto) => {
          notificar(texto);
          cargarProcesos();
          cargarCatalogos();
        }}
      />
    </div>
  );
}
