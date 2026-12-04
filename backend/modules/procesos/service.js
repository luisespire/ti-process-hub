/**
 * Módulo de gestión de procesos (CU-03 Gestionar procesos, CU-11 Registrar proceso,
 * CU-12 Actualizar proceso, CU-13 Categorizar proceso).
 * Solo el Administrador puede usar este módulo.
 */
const mongoose = require('mongoose');
const Process = require('../../models/Process');
const { registrarEvento } = require('../actividad/service');
const { HttpError } = require('../../shared/http');

const CAMPOS_EDITABLES = [
  'titulo', 'descripcion', 'objetivo', 'area', 'estado', 'criticidad', 'version',
  'responsable', 'areaResponsable', 'etiquetas', 'pasos', 'fechaAprobacion', 'fechaProximaRevision',
];

// CU-11
async function crearProceso(body, usuario) {
  const { codigo, titulo, descripcion, area, responsable } = body;
  if (!codigo || !titulo || !descripcion || !area || !responsable) {
    throw new HttpError(400, 'Los campos código, título, descripción, área y responsable son obligatorios.');
  }
  const codigoNormalizado = String(codigo).trim().toUpperCase();
  if (await Process.findOne({ codigo: codigoNormalizado })) {
    throw new HttpError(409, `Ya existe un proceso registrado con el código ${codigoNormalizado}.`);
  }
  const datos = { codigo: codigoNormalizado, creadoPor: usuario._id };
  ['titulo', 'descripcion', 'objetivo', 'area', 'estado', 'criticidad', 'version', 'responsable',
    'areaResponsable', 'etiquetas', 'pasos', 'fechaAprobacion', 'fechaProximaRevision'].forEach((campo) => {
    if (body[campo] !== undefined) datos[campo] = body[campo];
  });
  const proceso = await Process.create(datos);
  await registrarEvento({
    accion: 'creacion',
    proceso: proceso._id,
    usuario: usuario._id,
    area: proceso.area,
    detalle: `Proceso ${proceso.codigo} - ${proceso.titulo}`,
  });
  return proceso;
}

// CU-12 y CU-13 (la categoría es el campo área)
async function actualizarProceso(id, body, usuario) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new HttpError(400, 'Identificador de proceso inválido.');
  const proceso = await Process.findById(id);
  if (!proceso) throw new HttpError(404, 'Proceso no encontrado.');

  CAMPOS_EDITABLES.forEach((campo) => {
    if (body[campo] !== undefined) proceso[campo] = body[campo];
  });
  if (body.codigo && String(body.codigo).toUpperCase() !== proceso.codigo) {
    const codigoNormalizado = String(body.codigo).trim().toUpperCase();
    const existente = await Process.findOne({ codigo: codigoNormalizado, _id: { $ne: proceso._id } });
    if (existente) throw new HttpError(409, `El código ${codigoNormalizado} ya está en uso por otro proceso.`);
    proceso.codigo = codigoNormalizado;
  }
  proceso.actualizadoPor = usuario._id;
  await proceso.save();
  await registrarEvento({
    accion: 'actualizacion',
    proceso: proceso._id,
    usuario: usuario._id,
    area: proceso.area,
    detalle: `Proceso ${proceso.codigo} actualizado a la versión ${proceso.version}`,
  });
  return proceso;
}

module.exports = { crearProceso, actualizarProceso };
