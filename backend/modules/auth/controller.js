const { responder } = require('../../shared/http');
const { ROLES } = require('../../models/User');
const { DOMAIN } = require('../../middleware/domainMiddleware');
const service = require('./service');

const login = responder(async (req) => {
  const { token, usuario } = await service.iniciarSesion(req.body.email, req.body.password);
  return { body: { success: true, message: 'Autenticación exitosa.', token, usuario } };
});

const perfil = responder(async (req) => ({
  body: { success: true, usuario: req.user.toSafeJSON() },
}));

const roles = responder(async () => ({
  body: { success: true, roles: Object.values(ROLES), dominioInstitucional: `@${DOMAIN}` },
}));

module.exports = { login, perfil, roles };
