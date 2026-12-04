/**
 * Módulo de usuarios y roles (CU-02 Control de accesos, CU-14 Editar usuario,
 * CU-15 Registrar usuario, CU-16 Asignar rol).
 */
const mongoose = require('mongoose');
const User = require('../../models/User');
const Metric = require('../../models/Metric');
const { ROLES } = require('../../models/User');
const { esCorreoInstitucional, DOMAIN } = require('../../middleware/domainMiddleware');
const { HttpError } = require('../../shared/http');

function validarId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new HttpError(400, 'Identificador de usuario inválido.');
}

function rolValido(rol) {
  return Object.values(ROLES).includes(rol);
}

async function listarUsuarios({ rol, activo, search }) {
  const filtro = {};
  if (rol) filtro.rol = rol;
  if (activo !== undefined && activo !== '') filtro.activo = activo === 'true';
  if (search) {
    filtro.$or = [
      { nombre: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  const usuarios = await User.find(filtro).sort({ createdAt: -1 });
  return usuarios.map((usuario) => usuario.toSafeJSON());
}

// CU-15: registrar una cuenta institucional con su perfil
async function registrarUsuario({ nombre, email, password, rol, area, cargo }) {
  if (!nombre || !email || !password) {
    throw new HttpError(400, 'Los campos nombre, email y password son obligatorios.');
  }
  if (!esCorreoInstitucional(email)) {
    throw new HttpError(403, `Acceso restringido: solo se permiten correos con el dominio @${DOMAIN}.`);
  }
  const correo = email.trim().toLowerCase();
  if (await User.findOne({ email: correo })) {
    throw new HttpError(409, 'Ya existe un usuario registrado con ese correo institucional.');
  }
  const usuario = await User.create({
    nombre: nombre.trim(),
    email: correo,
    password,
    rol: rolValido(rol) ? rol : ROLES.LECTOR,
    area: area || 'Tecnologías de la Información',
    cargo: cargo || 'Colaborador',
  });
  return usuario.toSafeJSON();
}

// CU-14: editar los datos generales de un usuario
async function editarUsuario(id, actor, datos) {
  validarId(id);
  const usuario = await User.findById(id);
  if (!usuario) throw new HttpError(404, 'Usuario no encontrado.');

  if (datos.email !== undefined) {
    const correo = String(datos.email).trim().toLowerCase();
    if (!esCorreoInstitucional(correo)) {
      throw new HttpError(403, `Acceso restringido: solo se permiten correos con el dominio @${DOMAIN}.`);
    }
    const existente = await User.findOne({ email: correo, _id: { $ne: usuario._id } });
    if (existente) throw new HttpError(409, 'El correo ya pertenece a otro usuario.');
    usuario.email = correo;
  }
  if (datos.nombre !== undefined) usuario.nombre = String(datos.nombre).trim();
  if (datos.area !== undefined) usuario.area = datos.area;
  if (datos.cargo !== undefined) usuario.cargo = datos.cargo;

  await usuario.save();
  await Metric.create({
    accion: 'actualizacion',
    usuario: actor._id,
    detalle: `Datos de ${usuario.email} actualizados`,
  });
  return usuario.toSafeJSON();
}

// CU-16: asignar el perfil Lector o Administrador
async function actualizarRol(id, actor, rol) {
  if (!rolValido(rol)) {
    throw new HttpError(400, `Rol inválido. Valores permitidos: ${Object.values(ROLES).join(', ')}.`);
  }
  if (String(id) === String(actor._id)) throw new HttpError(400, 'No puede modificar su propio rol.');
  validarId(id);
  const usuario = await User.findByIdAndUpdate(id, { rol }, { new: true, runValidators: true });
  if (!usuario) throw new HttpError(404, 'Usuario no encontrado.');
  await Metric.create({
    accion: 'actualizacion',
    usuario: actor._id,
    detalle: `Rol de ${usuario.email} actualizado a ${rol}`,
  });
  return usuario.toSafeJSON();
}

// CU-02: activar o suspender el acceso de una cuenta
async function actualizarEstado(id, actor, activo) {
  if (typeof activo !== 'boolean') {
    throw new HttpError(400, 'El campo "activo" debe ser verdadero o falso.');
  }
  if (String(id) === String(actor._id)) throw new HttpError(400, 'No puede desactivar su propia cuenta.');
  validarId(id);
  const usuario = await User.findByIdAndUpdate(id, { activo }, { new: true, runValidators: true });
  if (!usuario) throw new HttpError(404, 'Usuario no encontrado.');
  return usuario.toSafeJSON();
}

module.exports = { listarUsuarios, registrarUsuario, editarUsuario, actualizarRol, actualizarEstado };
