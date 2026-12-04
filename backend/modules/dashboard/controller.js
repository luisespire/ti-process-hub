const { responder } = require('../../shared/http');
const service = require('./service');

const metricas = responder(async () => ({ body: { success: true, ...(await service.obtenerMetricas()) } }));

const ranking = responder(async (req) => {
  const lista = await service.obtenerRanking(req.query);
  return { body: { success: true, total: lista.length, ranking: lista } };
});

module.exports = { metricas, ranking };
