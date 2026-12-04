/**
 * ============================================================================
 *  Constantes y utilidades compartidas del frontend
 * ----------------------------------------------------------------------------
 *  Centraliza catálogos (áreas, estados, roles) y funciones de formato para
 *  evitar duplicación de literales en los componentes.
 * ============================================================================
 */

// Área de cada proceso (RF3)
export const AREAS = ['Administrativos', 'Técnicos', 'Seguridad'];

// Estados del documento (RF6)
export const ESTADOS = ['Vigente', 'Por actualizar', 'Obsoleto'];

// Criticidad del proceso
export const CRITICIDADES = ['Alta', 'Media', 'Baja'];

// Roles del sistema (RF2)
export const ROLES = ['Administrador', 'Editor', 'Lector'];

// Dominio institucional autorizado (RF1)
export const DOMINIO_INSTITUCIONAL = 'certus.edu.pe';

/**
 * Devuelve la clase CSS del badge según el estado del documento.
 * @param {string} estado Estado del proceso.
 * @returns {string} Clases de Tailwind.
 */
export function claseEstado(estado) {
  switch (estado) {
    case 'Vigente':
      return 'badge-vigente';
    case 'Por actualizar':
      return 'badge-porActualizar';
    case 'Obsoleto':
      return 'badge-obsoleto';
    default:
      return 'badge-neutral';
  }
}

/**
 * Devuelve la clase CSS del badge según el rol del usuario.
 * @param {string} rol Rol del usuario.
 * @returns {string} Clases de Tailwind.
 */
export function claseRol(rol) {
  switch (rol) {
    case 'Administrador':
      return 'badge bg-certus-800 text-white';
    case 'Editor':
      return 'badge bg-certus-100 text-certus-800';
    default:
      return 'badge-neutral';
  }
}

/**
 * Formatea una fecha en formato legible (es-PE).
 * @param {string|Date} fecha Valor a formatear.
 * @returns {string} Fecha formateada o "—" si no es válida.
 */
export function formatearFecha(fecha) {
  if (!fecha) return '—';
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return '—';
  return valor.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Convierte una lista de etiquetas separadas por comas en un arreglo limpio.
 * @param {string} texto Cadena ingresada por el usuario.
 * @returns {string[]} Arreglo de etiquetas.
 */
export function parsearEtiquetas(texto) {
  return String(texto || '')
    .split(',')
    .map((etiqueta) => etiqueta.trim())
    .filter(Boolean);
}
