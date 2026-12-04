const { responder } = require('../../shared/http');
const service = require('./service');

const listar = responder(async (req) => {
  const usuarios = await service.listarUsuarios(req.query);
  return { body: { success: true, total: usuarios.length, usuarios } };
});

const registrar = responder(async (req) => {
  const usuario = await service.registrarUsuario(req.body);
  return { status: 201, body: { success: true, message: 'Usuario registrado correctamente.', usuario } };
});

const editar = responder(async (req) => {
  const usuario = await service.editarUsuario(req.params.id, req.user, req.body);
  return { body: { success: true, message: 'Usuario actualizado correctamente.', usuario } };
});

const cambiarRol = responder(async (req) => {
  const usuario = await service.actualizarRol(req.params.id, req.user, req.body.rol);
  return { body: { success: true, message: `Rol actualizado a ${req.body.rol}.`, usuario } };
});

const cambiarEstado = responder(async (req) => {
  const usuario = await service.actualizarEstado(req.params.id, req.user, req.body.activo);
  return {
    body: {
      success: true,
      message: `Usuario ${req.body.activo ? 'activado' : 'desactivado'} correctamente.`,
      usuario,
    },
  };
});

module.exports = { listar, registrar, editar, cambiarRol, cambiarEstado };
