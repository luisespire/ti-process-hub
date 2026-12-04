/**
 * Módulo de catálogo (CU-04 Buscar procesos, CU-08 Filtrar por categoría).
 */
const Process = require('../../models/Process');
const { AREAS, ESTADOS, CRITICIDADES } = require('../../models/Process');
const { registrarEvento } = require('../actividad/service');

function escaparRegex(texto) {
  return String(texto).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function construirFiltros({ search, area, estado, criticidad, etiqueta }) {
  const filtro = {};
  if (area) filtro.area = area; // CU-08: filtro por categoría
  if (estado) filtro.estado = estado;
  if (criticidad) filtro.criticidad = criticidad;
  if (etiqueta) filtro.etiquetas = etiqueta.toLowerCase();
  if (search && search.trim()) {
    const termino = escaparRegex(search.trim());
    filtro.$or = [
      { codigo: { $regex: termino, $options: 'i' } },
      { titulo: { $regex: termino, $options: 'i' } },
      { descripcion: { $regex: termino, $options: 'i' } },
      { objetivo: { $regex: termino, $options: 'i' } },
      { responsable: { $regex: termino, $options: 'i' } },
      { etiquetas: { $regex: termino, $options: 'i' } },
    ];
  }
  return filtro;
}

// CU-04: búsqueda reactiva con paginación; registra la búsqueda en la bitácora
async function listarCatalogo(query, usuario) {
  const { page = 1, limit = 12, sort = '-updatedAt', search } = query;
  const pagina = Math.max(parseInt(page, 10) || 1, 1);
  const limite = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 100);
  const filtro = construirFiltros(query);

  const [total, procesos] = await Promise.all([
    Process.countDocuments(filtro),
    Process.find(filtro)
      .sort(sort)
      .skip((pagina - 1) * limite)
      .limit(limite)
      .populate('creadoPor', 'nombre email rol')
      .populate('actualizadoPor', 'nombre email rol'),
  ]);

  if (search && search.trim().length >= 2) {
    await registrarEvento({
      accion: 'busqueda',
      usuario: usuario ? usuario._id : null,
      terminoBusqueda: search.trim(),
      detalle: `${total} resultado(s) encontrado(s)`,
    });
  }
  return { total, pagina, limite, totalPaginas: Math.ceil(total / limite) || 1, procesos };
}

async function obtenerCatalogos() {
  const [porArea, porEstado, etiquetas] = await Promise.all([
    Process.aggregate([{ $group: { _id: '$area', total: { $sum: 1 } } }, { $sort: { total: -1 } }]),
    Process.aggregate([{ $group: { _id: '$estado', total: { $sum: 1 } } }]),
    Process.distinct('etiquetas'),
  ]);
  return {
    areas: AREAS,
    estados: ESTADOS,
    criticidades: CRITICIDADES,
    porArea: porArea.map((item) => ({ area: item._id, total: item.total })),
    porEstado: porEstado.map((item) => ({ estado: item._id, total: item.total })),
    etiquetas: etiquetas.sort(),
  };
}

module.exports = { listarCatalogo, obtenerCatalogos, construirFiltros };
