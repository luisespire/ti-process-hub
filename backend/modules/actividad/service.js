/**
 * Módulo de actividad (CU-09: registrar consulta).
 * Registra en la bitácora cada visualización, descarga, búsqueda o cambio relevante.
 */
const Metric = require('../../models/Metric');

async function registrarEvento({ accion, proceso = null, usuario = null, area = '', detalle = '', terminoBusqueda }) {
  const evento = { accion, proceso, usuario, area, detalle };
  if (terminoBusqueda) evento.terminoBusqueda = terminoBusqueda;
  return Metric.create(evento);
}

module.exports = { registrarEvento };
