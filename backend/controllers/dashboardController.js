/**
 * ============================================================================
 *  Controlador: Dashboard Analítico (RF6)
 * ----------------------------------------------------------------------------
 *  Entrega métricas en tiempo real:
 *    - Total de procesos, documentos vigentes y documentos por actualizar.
 *    - Distribución por área y criticidad.
 *    - Ranking de procesos más consultados.
 *    - Actividad de los últimos 7 días.
 * ============================================================================
 */

const Process = require('../models/Process');
const Metric = require('../models/Metric');
const User = require('../models/User');

/* ===========================================================================
 *  GET /api/dashboard/metricas  ->  Métricas consolidadas del panel
 * ========================================================================= */
async function obtenerMetricas(req, res, next) {
  try {
    // Se ejecutan todas las agregaciones en paralelo para reducir la latencia
    const [
      totalProcesos,
      vigentes,
      porActualizar,
      obsoletos,
      totalUsuarios,
      usuariosActivos,
      totalConsultas,
      totalDescargas,
      porArea,
      porCriticidad,
      topProcesos,
      ultimosProcesos,
      actividadReciente,
      totalBusquedas,
    ] = await Promise.all([
      Process.countDocuments(),
      Process.countDocuments({ estado: 'Vigente' }),
      Process.countDocuments({ estado: 'Por actualizar' }),
      Process.countDocuments({ estado: 'Obsoleto' }),
      User.countDocuments(),
      User.countDocuments({ activo: true }),
      Process.aggregate([{ $group: { _id: null, total: { $sum: '$consultas' } } }]),
      Process.aggregate([{ $group: { _id: null, total: { $sum: '$descargas' } } }]),
      Process.aggregate([
        { $group: { _id: '$area', total: { $sum: 1 }, consultas: { $sum: '$consultas' } } },
        { $sort: { total: -1 } },
      ]),
      Process.aggregate([{ $group: { _id: '$criticidad', total: { $sum: 1 } } }, { $sort: { total: -1 } }]),
      Process.find({ estado: { $ne: 'Obsoleto' } })
        .sort({ consultas: -1 })
        .limit(5)
        .select('codigo titulo area estado version consultas descargas'),
      Process.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('codigo titulo area estado version responsable createdAt')
        .populate('creadoPor', 'nombre rol'),
      Metric.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 6)) },
          },
        },
        {
          $group: {
            _id: {
              dia: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              accion: '$accion',
            },
            total: { $sum: 1 },
          },
        },
        { $sort: { '_id.dia': 1 } },
      ]),
      Metric.countDocuments({ accion: 'busqueda' }),
    ]);

    // Se construye la serie de actividad diaria de los últimos 7 días
    const serieActividad = [];
    for (let i = 6; i >= 0; i -= 1) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      const dia = fecha.toISOString().slice(0, 10);

      const registros = actividadReciente.filter((item) => item._id.dia === dia);
      const obtenerTotal = (accion) =>
        registros.find((item) => item._id.accion === accion)?.total || 0;

      serieActividad.push({
        dia,
        visualizaciones: obtenerTotal('visualizacion'),
        descargas: obtenerTotal('descarga'),
        busquedas: obtenerTotal('busqueda'),
        total: registros.reduce((acumulado, item) => acumulado + item.total, 0),
      });
    }

    return res.status(200).json({
      success: true,
      resumen: {
        totalProcesos,
        documentosVigentes: vigentes,
        documentosPorActualizar: porActualizar,
        documentosObsoletos: obsoletos,
        totalUsuarios,
        usuariosActivos,
        totalConsultas: totalConsultas[0]?.total || 0,
        totalDescargas: totalDescargas[0]?.total || 0,
        totalBusquedas,
        porcentajeVigencia: totalProcesos > 0 ? Math.round((vigentes / totalProcesos) * 100) : 0,
      },
      porArea: porArea.map((item) => ({
        area: item._id,
        total: item.total,
        consultas: item.consultas,
      })),
      porCriticidad: porCriticidad.map((item) => ({ criticidad: item._id, total: item.total })),
      topProcesos,
      ultimosProcesos,
      actividad: serieActividad,
      generadoEl: new Date().toISOString(),
    });
  } catch (error) {
    return next(error);
  }
}

/* ===========================================================================
 *  GET /api/dashboard/ranking  ->  Ranking de procesos más consultados (RF6)
 * ========================================================================= */
async function obtenerRanking(req, res, next) {
  try {
    const limite = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const { area } = req.query;

    const filtro = area ? { area } : {};

    const ranking = await Process.find(filtro)
      .sort({ consultas: -1, descargas: -1 })
      .limit(limite)
      .select('codigo titulo area estado version responsable consultas descargas updatedAt');

    return res.status(200).json({
      success: true,
      total: ranking.length,
      ranking,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { obtenerMetricas, obtenerRanking };
