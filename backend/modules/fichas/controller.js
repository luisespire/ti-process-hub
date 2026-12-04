const { responder } = require('../../shared/http');
const service = require('./service');

const ver = responder(async (req) => {
  const proceso = await service.visualizarFicha(req.params.id, req.user);
  return { body: { success: true, proceso } };
});

const descargar = responder(async (req) => {
  const ficha = await service.descargarFicha(req.params.id, req.user);
  return { body: { success: true, ficha } };
});

module.exports = { ver, descargar };
