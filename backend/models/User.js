/**
 * ============================================================================
 *  Modelo: User (Usuarios del sistema)
 * ----------------------------------------------------------------------------
 *  RF1: Solo se admiten correos con el dominio institucional @certus.edu.pe
 *  RF2: Control de acceso basado en roles (Administrador, Editor, Lector)
 * ============================================================================
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Roles disponibles en el sistema (RF2)
const ROLES = {
  ADMINISTRADOR: 'Administrador',
  EDITOR: 'Editor',
  LECTOR: 'Lector',
};

// Dominio institucional por defecto (RF1)
const DOMAIN = process.env.INSTITUTIONAL_DOMAIN || 'certus.edu.pe';

// Expresión regular que valida un correo bajo el dominio institucional
const INSTITUTIONAL_EMAIL_REGEX = new RegExp(`^[A-Za-z0-9._%+-]+@${DOMAIN.replace('.', '\\.')}$`, 'i');

const userSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
      maxlength: [120, 'El nombre no puede superar los 120 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'El correo institucional es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [INSTITUTIONAL_EMAIL_REGEX, `Solo se permiten correos con el dominio @${DOMAIN}`],
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false, // Por defecto no se devuelve en las consultas
    },
    rol: {
      type: String,
      enum: {
        values: Object.values(ROLES),
        message: 'El rol {VALUE} no es válido',
      },
      default: ROLES.LECTOR,
    },
    area: {
      type: String,
      trim: true,
      default: 'Tecnologías de la Información',
    },
    cargo: {
      type: String,
      trim: true,
      default: 'Colaborador',
    },
    activo: {
      type: Boolean,
      default: true, // Permite desactivar el acceso sin eliminar al usuario
    },
    ultimoAcceso: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // createdAt / updatedAt
    versionKey: false,
  }
);

/* ---------------------------------------------------------------------------
 *  Middleware previo al guardado: cifra la contraseña cuando es nueva o cambia
 * ------------------------------------------------------------------------- */
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (error) {
    return next(error);
  }
});

/* ---------------------------------------------------------------------------
 *  Métodos de instancia
 * ------------------------------------------------------------------------- */

/**
 * Compara una contraseña en texto plano con el hash almacenado.
 * @param {string} candidatePassword Contraseña ingresada por el usuario.
 * @returns {Promise<boolean>} true si coinciden.
 */
userSchema.methods.compararPassword = function compararPassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Devuelve una representación segura del usuario (sin contraseña).
 */
userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    _id: this._id,
    nombre: this.nombre,
    email: this.email,
    rol: this.rol,
    area: this.area,
    cargo: this.cargo,
    activo: this.activo,
    ultimoAcceso: this.ultimoAcceso,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

/* ---------------------------------------------------------------------------
 *  Propiedades estáticas
 * ------------------------------------------------------------------------- */
userSchema.statics.ROLES = ROLES;
userSchema.statics.INSTITUTIONAL_DOMAIN = DOMAIN;
userSchema.statics.INSTITUTIONAL_EMAIL_REGEX = INSTITUTIONAL_EMAIL_REGEX;

module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
module.exports.INSTITUTIONAL_DOMAIN = DOMAIN;
module.exports.INSTITUTIONAL_EMAIL_REGEX = INSTITUTIONAL_EMAIL_REGEX;
