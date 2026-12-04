/**
 * ============================================================================
 *  Modelo: Process (Procesos / Manuales técnicos y administrativos)
 * ----------------------------------------------------------------------------
 *  RF3: CRUD de procesos categorizados en "Administrativos", "Técnicos" y "Seguridad".
 *  RF4: Campos indexados (texto) para el buscador inteligente.
 *  RF5: Array de pasos operativos que alimenta la ficha técnica en PDF.
 *  RF6: Campo "consultas" usado para el ranking de procesos más vistos.
 * ============================================================================
 */

const mongoose = require('mongoose');

// Áreas institucionales (RF3)
const AREAS = ['Administrativos', 'Técnicos', 'Seguridad'];

// Estados del documento (RF6: vigentes / por actualizar / obsoletos)
const ESTADOS = ['Vigente', 'Por actualizar', 'Obsoleto'];

// Criticidad del proceso (útil para priorizar revisiones)
const CRITICIDADES = ['Alta', 'Media', 'Baja'];

/**
 * Sub-esquema: paso operativo del proceso (alimenta la ficha técnica - RF5).
 */
const pasoSchema = new mongoose.Schema(
  {
    orden: {
      type: Number,
      required: [true, 'El orden del paso es obligatorio'],
      min: [1, 'El orden inicia en 1'],
    },
    titulo: {
      type: String,
      required: [true, 'El título del paso es obligatorio'],
      trim: true,
      maxlength: [160, 'El título del paso no puede superar los 160 caracteres'],
    },
    descripcion: {
      type: String,
      required: [true, 'La descripción del paso es obligatoria'],
      trim: true,
      maxlength: [1000, 'La descripción del paso no puede superar los 1000 caracteres'],
    },
    responsable: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: true }
);

const processSchema = new mongoose.Schema(
  {
    codigo: {
      type: String,
      required: [true, 'El código del proceso es obligatorio'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z]{2,4}-\d{2,4}$/, 'El código debe tener el formato TI-001 o ADM-12'],
    },
    titulo: {
      type: String,
      required: [true, 'El título del proceso es obligatorio'],
      trim: true,
      minlength: [5, 'El título debe tener al menos 5 caracteres'],
      maxlength: [180, 'El título no puede superar los 180 caracteres'],
    },
    descripcion: {
      type: String,
      required: [true, 'La descripción del proceso es obligatoria'],
      trim: true,
      maxlength: [2000, 'La descripción no puede superar los 2000 caracteres'],
    },
    objetivo: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'El objetivo no puede superar los 1000 caracteres'],
    },
    area: {
      type: String,
      required: [true, 'El área es obligatoria'],
      enum: {
        values: AREAS,
        message: 'El área {VALUE} no es válida. Use: Administrativos, Técnicos o Seguridad',
      },
    },
    estado: {
      type: String,
      enum: {
        values: ESTADOS,
        message: 'El estado {VALUE} no es válido. Use: Vigente, Por actualizar u Obsoleto',
      },
      default: 'Vigente',
    },
    criticidad: {
      type: String,
      enum: {
        values: CRITICIDADES,
        message: 'La criticidad {VALUE} no es válida',
      },
      default: 'Media',
    },
    version: {
      type: String,
      trim: true,
      default: '1.0',
    },
    responsable: {
      type: String,
      required: [true, 'El responsable del proceso es obligatorio'],
      trim: true,
    },
    areaResponsable: {
      type: String,
      trim: true,
      default: 'Tecnologías de la Información',
    },
    etiquetas: {
      type: [String],
      default: [],
      // Normaliza las etiquetas a minúsculas y sin espacios sobrantes
      set: (etiquetas) =>
        (etiquetas || [])
          .map((etiqueta) => String(etiqueta).trim().toLowerCase())
          .filter(Boolean),
    },
    pasos: {
      type: [pasoSchema],
      default: [],
      validate: {
        validator: (pasos) => pasos.length <= 50,
        message: 'Un proceso no puede tener más de 50 pasos',
      },
    },
    fechaAprobacion: {
      type: Date,
      default: Date.now,
    },
    fechaProximaRevision: {
      type: Date,
      default: null,
    },
    consultas: {
      type: Number,
      default: 0, // Contador usado por RF6 (procesos más consultados)
    },
    descargas: {
      type: Number,
      default: 0, // Simulación de descargas en PDF (RF5)
    },
    creadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actualizadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

/* ---------------------------------------------------------------------------
 *  Índices
 *  - Índice de texto para el buscador inteligente (RF4)
 *  - Índices simples para filtros frecuentes por área y estado
 * ------------------------------------------------------------------------- */
processSchema.index(
  { titulo: 'text', descripcion: 'text', codigo: 'text', etiquetas: 'text', responsable: 'text' },
  {
    weights: { codigo: 5, titulo: 4, etiquetas: 3, descripcion: 1, responsable: 1 },
    name: 'BuscadorInteligenteIndex',
  }
);
processSchema.index({ area: 1, estado: 1 });
processSchema.index({ consultas: -1 });

/* ---------------------------------------------------------------------------
 *  Hook: normaliza el número de orden de los pasos antes de guardar (RF5)
 * ------------------------------------------------------------------------- */
processSchema.pre('save', function ordenarPasos(next) {
  if (Array.isArray(this.pasos) && this.pasos.length > 0) {
    this.pasos = this.pasos
      .slice()
      .sort((a, b) => a.orden - b.orden)
      .map((paso, indice) => {
        const pasoPlano = typeof paso.toObject === 'function' ? paso.toObject() : { ...paso };
        pasoPlano.orden = indice + 1;
        return pasoPlano;
      });
  }
  next();
});

/* ---------------------------------------------------------------------------
 *  Propiedades estáticas
 * ------------------------------------------------------------------------- */
processSchema.statics.AREAS = AREAS;
processSchema.statics.ESTADOS = ESTADOS;
processSchema.statics.CRITICIDADES = CRITICIDADES;

const Process = mongoose.model('Process', processSchema);

module.exports = Process;
module.exports.AREAS = AREAS;
module.exports.ESTADOS = ESTADOS;
module.exports.CRITICIDADES = CRITICIDADES;
