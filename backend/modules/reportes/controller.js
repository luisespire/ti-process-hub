const { responder } = require('../../shared/http');
const service = require('./service');

const vigenciaConsultas = responder(async (req) => ({
  body: { success: true, reporte: await service.generarReporteVigencia(req.user) },
}));

module.exports = { vigenciaConsultas };
