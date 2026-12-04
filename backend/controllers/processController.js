/**
 * ============================================================================
 *  Controlador: Procesos / Manuales
 * ----------------------------------------------------------------------------
 *  RF3: CRUD completo con categorización por área.
 *  RF4: Buscador inteligente por palabra clave, código, etiqueta o categoría.
 *  RF5: Ficha técnica con pasos operativos y descarga simulada en PDF.
 * ============================================================================
 */

const mongoose = require('mongoose');
const Process = require('../models/Process');
const Metric = require('../models/Metric');
const { AREAS, ESTADOS, CRITICIDADES } = require('../models/Process');

/**
 * Escapa caracteres especiales para usarlos de forma segura dentro de una RegExp.
 * @param {string} texto Texto a escapar.
 * @returns {string}
 */
function escaparRegex(texto) {
  return String(texto).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Construye el objeto de filtros a partir del query string (RF4).
 * @param {object} query req.query
 * @returns {object} Filtro de Mongoose
 */
function construirFiltros(query) {
  const { search, area, estado, criticidad, etiqueta } = query;
  const filtro = {};

  if (area) filtro.area = area;
  if (estado) filtro.estado = estado;
  if (criticidad) filtro.criticidad = criticidad;
  if (etiqueta) filtro.etiquetas = etiqueta.toLowerCase();

  if (search && search.trim()) {
    const termino = escaparRegex(search.trim());
    // Búsqueda reactiva en código, título, descripción, etiquetas y responsable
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

/* ===========================================================================
 *  GET /api/processes  ->  Listado con filtros, buscador y paginación (RF3/RF4)
 * ========================================================================= */
async function listarProcesos(req, res, next) {
  try {
    const { page = 1, limit = 12, sort = '-updatedAt', search } = req.query;

    const pagina = Math.max(parseInt(page, 10) || 1, 1);
    const limite = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 100);
    const filtro = construirFiltros(req.query);

    const [total, procesos] = await Promise.all([
      Process.countDocuments(filtro),
      Process.find(filtro)
        .sort(sort)
        .skip((pagina - 1) * limite)
        .limit(limite)
        .populate('creadoPor', 'nombre email rol')
        .populate('actualizadoPor', 'nombre email rol'),
    ]);

    // Trazabilidad: se registra la búsqueda cuando el término tiene longitud útil
    if (search && search.trim().length >= 2) {
      await Metric.create({
        accion: 'busqueda',
        usuario: req.user ? req.user._id : null,
        terminoBusqueda: search.trim(),
        detalle: `${total} resultado(s) encontrado(s)`,
      });
    }

    return res.status(200).json({
      success: true,
      total,
      pagina,
      limite,
      totalPaginas: Math.ceil(total / limite) || 1,
      procesos,
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  GET /api/processes/meta  ->  Catálogos y contadores por categoría (RF4)
 * ========================================================================= */
async function obtenerCatalogos(req, res, next) {
  try {
    const [porArea, porEstado, etiquetas] = await Promise.all([
      Process.aggregate([{ $group: { _id: '$area', total: { $sum: 1 } } }, { $sort: { total: -1 } }]),
      Process.aggregate([{ $group: { _id: '$estado', total: { $sum: 1 } } }]),
      Process.distinct('etiquetas'),
    ]);

    return res.status(200).json({
      success: true,
      areas: AREAS,
      estados: ESTADOS,
      criticidades: CRITICIDADES,
      porArea: porArea.map((item) => ({ area: item._id, total: item.total })),
      porEstado: porEstado.map((item) => ({ estado: item._id, total: item.total })),
      etiquetas: etiquetas.sort(),
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  GET /api/processes/:id  ->  Detalle del proceso + registro de consulta (RF6)
 * ========================================================================= */
async function obtenerProceso(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Identificador de proceso inválido.' });
    }

    // Se incrementa el contador de consultas de forma atómica
    const proceso = await Process.findByIdAndUpdate(id, { $inc: { consultas: 1 } }, { new: true })
      .populate('creadoPor', 'nombre email rol')
      .populate('actualizadoPor', 'nombre email rol');

    if (!proceso) {
      return res.status(404).json({ success: false, message: 'Proceso no encontrado.' });
    }

    await Metric.create({
      accion: 'visualizacion',
      proceso: proceso._id,
      usuario: req.user ? req.user._id : null,
      area: proceso.area,
      detalle: `Visualización de la ficha ${proceso.codigo}`,
    });

    return res.status(200).json({ success: true, proceso });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  POST /api/processes  ->  Crear proceso (Administrador / Editor) (RF3)
 * ========================================================================= */
async function crearProceso(req, res, next) {
  try {
    const {
      codigo,
      titulo,
      descripcion,
      objetivo,
      area,
      estado,
      criticidad,
      version,
      responsable,
      areaResponsable,
      etiquetas,
      pasos,
      fechaAprobacion,
      fechaProximaRevision,
    } = req.body;

    if (!codigo || !titulo || !descripcion || !area || !responsable) {
      return res.status(400).json({
        success: false,
        message: 'Los campos código, título, descripción, área y responsable son obligatorios.',
      });
    }

    const codigoNormalizado = String(codigo).trim().toUpperCase();
    const existente = await Process.findOne({ codigo: codigoNormalizado });

    if (existente) {
      return res.status(409).json({
        success: false,
        message: `Ya existe un proceso registrado con el código ${codigoNormalizado}.`,
      });
    }

    const proceso = await Process.create({
      codigo: codigoNormalizado,
      titulo,
      descripcion,
      objetivo,
      area,
      estado,
      criticidad,
      version,
      responsable,
      areaResponsable,
      etiquetas,
      pasos,
      fechaAprobacion,
      fechaProximaRevision,
      creadoPor: req.user._id,
    });

    await Metric.create({
      accion: 'creacion',
      proceso: proceso._id,
      usuario: req.user._id,
      area: proceso.area,
      detalle: `Proceso ${proceso.codigo} - ${proceso.titulo}`,
    });

    return res.status(201).json({
      success: true,
      message: 'Proceso registrado correctamente.',
      proceso,
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  PUT /api/processes/:id  ->  Actualizar proceso (Administrador / Editor) (RF3)
 * ========================================================================= */
async function actualizarProceso(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Identificador de proceso inválido.' });
    }

    const proceso = await Process.findById(id);

    if (!proceso) {
      return res.status(404).json({ success: false, message: 'Proceso no encontrado.' });
    }

    // Se actualizan únicamente los campos enviados en el cuerpo
    const camposEditables = [
      'titulo',
      'descripcion',
      'objetivo',
      'area',
      'estado',
      'criticidad',
      'version',
      'responsable',
      'areaResponsable',
      'etiquetas',
      'pasos',
      'fechaAprobacion',
      'fechaProximaRevision',
    ];

    camposEditables.forEach((campo) => {
      if (req.body[campo] !== undefined) proceso[campo] = req.body[campo];
    });

    // Validación de código único si se intenta cambiar
    if (req.body.codigo && req.body.codigo.toUpperCase() !== proceso.codigo) {
      const codigoNormalizado = String(req.body.codigo).trim().toUpperCase();
      const existente = await Process.findOne({ codigo: codigoNormalizado, _id: { $ne: proceso._id } });

      if (existente) {
        return res.status(409).json({
          success: false,
          message: `El código ${codigoNormalizado} ya está en uso por otro proceso.`,
        });
      }
      proceso.codigo = codigoNormalizado;
    }

    proceso.actualizadoPor = req.user._id;
    await proceso.save();

    await Metric.create({
      accion: 'actualizacion',
      proceso: proceso._id,
      usuario: req.user._id,
      area: proceso.area,
      detalle: `Proceso ${proceso.codigo} actualizado a la versión ${proceso.version}`,
    });

    return res.status(200).json({
      success: true,
      message: 'Proceso actualizado correctamente.',
      proceso,
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  DELETE /api/processes/:id  ->  Eliminar proceso (solo Administrador) (RF3)
 * ========================================================================= */
async function eliminarProceso(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Identificador de proceso inválido.' });
    }

    const proceso = await Process.findByIdAndDelete(id);

    if (!proceso) {
      return res.status(404).json({ success: false, message: 'Proceso no encontrado.' });
    }

    await Metric.create({
      accion: 'eliminacion',
      usuario: req.user._id,
      area: proceso.area,
      detalle: `Proceso ${proceso.codigo} - ${proceso.titulo} eliminado`,
    });

    return res.status(200).json({
      success: true,
      message: 'Proceso eliminado correctamente.',
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  GET /api/processes/:id/ficha  ->  Datos de la ficha técnica (RF5)
 * ---------------------------------------------------------------------------
 *  Devuelve la información consolidada del proceso para que el frontend
 *  genere y descargue el documento en PDF (descarga simulada).
 * ========================================================================= */
async function obtenerFichaTecnica(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Identificador de proceso inválido.' });
    }

    const proceso = await Process.findByIdAndUpdate(
      id,
      { $inc: { descargas: 1 } },
      { new: true }
    ).populate('creadoPor', 'nombre email rol');

    if (!proceso) {
      return res.status(404).json({ success: false, message: 'Proceso no encontrado.' });
    }

    await Metric.create({
      accion: 'descarga',
      proceso: proceso._id,
      usuario: req.user ? req.user._id : null,
      area: proceso.area,
      detalle: `Descarga simulada de la ficha ${proceso.codigo}`,
    });

    return res.status(200).json({
      success: true,
      ficha: {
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
        generadoPor: req.user ? req.user.nombre : 'Sistema',
        generadoEl: new Date().toISOString(),
        institucion: 'Escuela de Educación Superior CERTUS',
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarProcesos,
  obtenerCatalogos,
  obtenerProceso,
  crearProceso,
  actualizarProceso,
  eliminarProceso,
  obtenerFichaTecnica,
};
