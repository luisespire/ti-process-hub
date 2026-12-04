const { responder } = require('../../shared/http');
const service = require('./service');

const crear = responder(async (req) => {
  const proceso = await service.crearProceso(req.body, req.user);
  return { status: 201, body: { success: true, message: 'Proceso registrado correctamente.', proceso } };
});

const actualizar = responder(async (req) => {
  const proceso = await service.actualizarProceso(req.params.id, req.body, req.user);
  return { body: { success: true, message: 'Proceso actualizado correctamente.', proceso } };
});

module.exports = { crear, actualizar };
