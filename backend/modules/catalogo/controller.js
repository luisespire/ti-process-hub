const { responder } = require('../../shared/http');
const service = require('./service');

const listar = responder(async (req) => {
  const resultado = await service.listarCatalogo(req.query, req.user);
  return { body: { success: true, ...resultado } };
});

const catalogos = responder(async () => ({
  body: { success: true, ...(await service.obtenerCatalogos()) },
}));

module.exports = { listar, catalogos };
