/* ===========================================================================
 *  GET /api/auth/roles  ->  Catálogo de roles (privado)
 * ========================================================================= */
async function listarRoles(req, res, next) {
  try {
    return res.status(200).json({
      success: true,
      roles: Object.values(ROLES),
      dominioInstitucional: `@${DOMAIN}`,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
  registrarUsuario,
  obtenerPerfil,
  listarUsuarios,
  actualizarRol,
  actualizarEstado,
  listarRoles,
};
