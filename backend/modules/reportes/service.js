/**
 * Módulo de reportes (CU-19 Generar reporte).
 * Reúne los datos de vigencia (CU-17) y de frecuencia de consultas (CU-18)
 * en un solo documento que la interfaz puede descargar.
 */
const Process = require('../../models/Process');

async function generarReporteVigencia(usuario) {
  const procesos = await Process.find()
    .sort({ consultas: -1, descargas: -1 })
    .select('codigo titulo area estado version fechaProximaRevision consultas descargas');

  const vigentes = procesos.filter((p) => p.estado === 'Vigente').length;
  const porActualizar = procesos.filter((p) => p.estado === 'Por actualizar').length;
  const totalConsultas = procesos.reduce((suma, p) => suma + (p.consultas || 0), 0);
  const totalDescargas = procesos.reduce((suma, p) => suma + (p.descargas || 0), 0);

  const porArea = ['Administrativos', 'Técnicos', 'Seguridad'].map((area) => {
    const delArea = procesos.filter((p) => p.area === area);
    return {
      area,
      total: delArea.length,
      vigentes: delArea.filter((p) => p.estado === 'Vigente').length,
      porActualizar: delArea.filter((p) => p.estado === 'Por actualizar').length,
      consultas: delArea.reduce((suma, p) => suma + (p.consultas || 0), 0),
      descargas: delArea.reduce((suma, p) => suma + (p.descargas || 0), 0),
    };
  });

  return {
    titulo: 'Reporte de vigencia y frecuencia de consultas',
    institucion: 'Escuela de Educación Superior CERTUS',
    generadoPor: usuario.nombre,
    generadoEl: new Date().toISOString(),
    resumen: {
      totalProcesos: procesos.length,
      documentosVigentes: vigentes,
      documentosPorActualizar: porActualizar,
      porcentajeVigencia: procesos.length > 0 ? Math.round((vigentes / procesos.length) * 100) : 0,
      totalConsultas,
      totalDescargas,
    },
    porArea,
    procesos: procesos.map((p) => ({
      codigo: p.codigo,
      titulo: p.titulo,
      area: p.area,
      estado: p.estado,
      version: p.version,
      fechaProximaRevision: p.fechaProximaRevision,
      consultas: p.consultas,
      descargas: p.descargas,
    })),
  };
}

module.exports = { generarReporteVigencia };
