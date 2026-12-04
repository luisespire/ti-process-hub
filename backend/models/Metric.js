/**
 * ============================================================================
 *  Modelo: Metric (Bitácora de actividad)
 * ----------------------------------------------------------------------------
 *  Almacena cada evento relevante del sistema (visualización, descarga,
 *  búsqueda, creación, edición) para alimentar el Dashboard Analítico (RF6)
 *  y el ranking de procesos más consultados.
 * ============================================================================
 */

const mongoose = require('mongoose');

// Tipos de evento registrados
const ACCIONES = ['visualizacion', 'descarga', 'busqueda', 'creacion', 'actualizacion', 'eliminacion'];

const metricSchema = new mongoose.Schema(
  {
    accion: {
      type: String,
      required: [true, 'La acción es obligatoria'],
      enum: {
        values: ACCIONES,
        message: 'La acción {VALUE} no es válida',
      },
    },
    proceso: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Process',
      default: null, // Puede ser null en eventos globales como una búsqueda sin resultados
    },
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Puede ser null si el evento es anónimo
    },
    area: {
      type: String,
      trim: true,
      default: '',
    },
    terminoBusqueda: {
      type: String,
      trim: true,
      default: '',
    },
    detalle: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'El detalle no puede superar los 500 caracteres'],
    },
  },
  {
    timestamps: true, // createdAt marca el momento exacto del evento
    versionKey: false,
  }
);

/* ---------------------------------------------------------------------------
 *  Índices para acelerar las agregaciones del dashboard (RF6)
 * ------------------------------------------------------------------------- */
metricSchema.index({ accion: 1, createdAt: -1 });
metricSchema.index({ proceso: 1, accion: 1 });
metricSchema.index({ createdAt: -1 });

metricSchema.statics.ACCIONES = ACCIONES;

const Metric = mongoose.model('Metric', metricSchema);

module.exports = Metric;
module.exports.ACCIONES = ACCIONES;
