/**
 * Módulo de fichas técnicas (CU-05 Visualizar ficha técnica, CU-10 Descargar ficha).
 * Cada visualización registra la consulta (CU-09) en la bitácora.
 */
const mongoose = require('mongoose');
const Process = require('../../models/Process');
const { registrarEvento } = require('../actividad/service');
const { HttpError } = require('../../shared/http');

function validarId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new HttpError(400, 'Identificador de proceso inválido.');
}

// CU-05 y CU-09
async function visualizarFicha(id, usuario) {
  validarId(id);
  const proceso = await Process.findByIdAndUpdate(id, { $inc: { consultas: 1 } }, { new: true })
    .populate('creadoPor', 'nombre email rol')
    .populate('actualizadoPor', 'nombre email rol');
  if (!proceso) throw new HttpError(404, 'Proceso no encontrado.');
  await registrarEvento({
    accion: 'visualizacion',
    proceso: proceso._id,
    usuario: usuario ? usuario._id : null,
    area: proceso.area,
    detalle: `Visualización de la ficha ${proceso.codigo}`,
  });
  return proceso;
}

// CU-10: entrega los datos de la ficha para generar el documento; registra la descarga
async function descargarFicha(id, usuario) {
  validarId(id);
  const proceso = await Process.findByIdAndUpdate(id, { $inc: { descargas: 1 } }, { new: true })
    .populate('creadoPor', 'nombre email rol');
  if (!proceso) throw new HttpError(404, 'Proceso no encontrado.');
  await registrarEvento({
    accion: 'descarga',
    proceso: proceso._id,
    usuario: usuario ? usuario._id : null,
    area: proceso.area,
    detalle: `Descarga de la ficha ${proceso.codigo}`,
  });
  return {
    codigo: proceso.codigo,
    titulo: proceso.titulo,
    descripcion: proceso.descripcion,
    objetivo: proceso.objetivo,
    area: proceso.area,
    estado: proceso.estado,
    criticidad: proceso.criticidad,
    version: proceso.version,
    responsable: proceso.responsable,
    areaResponsable: proceso.areaResponsable,
    etiquetas: proceso.etiquetas,
    pasos: proceso.pasos,
    fechaAprobacion: proceso.fechaAprobacion,
    fechaProximaRevision: proceso.fechaProximaRevision,
    consultas: proceso.consultas,
    descargas: proceso.descargas,
    generadoPor: usuario ? usuario.nombre : 'Sistema',
    generadoEl: new Date().toISOString(),
    institucion: 'Escuela de Educación Superior CERTUS',
  };
}

module.exports = { visualizarFicha, descargarFicha };
