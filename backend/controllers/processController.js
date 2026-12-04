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
  obtenerFichaTecnica,
};
