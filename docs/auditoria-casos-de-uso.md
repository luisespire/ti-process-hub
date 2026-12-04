# Auditoría de casos de uso (Fase 0)

Versión de referencia: V2 del documento "Evidencia 2 Grupo 3", casos de uso CU-01 a CU-19.
Alcance: la aplicación debe cubrir estos 19 casos de uso. Lo que quede fuera se retira.

## Estado por caso de uso

| CU | Caso de uso | Estado | Dónde está (versión 0.5) | Observación |
|----|-------------|--------|--------------------------|-------------|
| CU-01 | Iniciar sesión | Existe | `authController.login`, `Login.jsx` | Sin cambios de fondo. |
| CU-02 | Control de accesos | Parcial | `authRoutes.js` (listar, rol, estado), `DashboardView` | Se separa en su propio módulo. La activación o suspensión de cuentas se mantiene dentro de este caso de uso. |
| CU-03 | Gestionar procesos | Existe | `processRoutes.js`, `CatalogView`, `ProcessFormModal` | Solo Administrador. La eliminación se retira. |
| CU-04 | Buscar procesos | Existe | `listarProcesos` (búsqueda), `SearchBar`, `CatalogView` | Registra la búsqueda en la bitácora. |
| CU-05 | Visualizar ficha técnica | Existe | `obtenerProceso`, `ProcessModal` | Registra la visualización. |
| CU-06 | Consultar dashboard | Existe, con brecha | `dashboardRoutes.js`, `DashboardView` | Las rutas solo piden sesión. Deben ser exclusivas de Administrador. |
| CU-07 | Validar correo institucional | Existe (simulación) | `domainMiddleware.js`, `login` | Valida el dominio del correo. Simulación acordada. |
| CU-08 | Filtrar por categoría | Existe | `construirFiltros` (parámetro `area`), `CatalogView` | Verificar el control de la interfaz. |
| CU-09 | Registrar consulta | Existe | `obtenerProceso` crea registro `visualizacion` | Sin cambios. |
| CU-10 | Descargar ficha | Existe | `obtenerFichaTecnica`, PDF con jsPDF en `CatalogView` | La descarga es simulada en el navegador. Se mantiene. |
| CU-11 | Registrar proceso | Existe, con brecha | `crearProceso` | Permite a Editor. Debe ser solo Administrador. |
| CU-12 | Actualizar proceso | Existe, con brecha | `actualizarProceso` | Permite a Editor. Debe ser solo Administrador. |
| CU-13 | Categorizar proceso | Existe | Campo `area` en `actualizarProceso` | No tiene ruta propia; se atiende con la actualización. |
| CU-14 | Editar usuario | **Falta** | Solo existen cambio de rol y de estado | Falta editar nombre, correo y datos generales (endpoint y pantalla). |
| CU-15 | Registrar usuario | Existe | `POST /auth/register`, `DashboardView` | Sin cambios de fondo. |
| CU-16 | Asignar rol | Existe | `actualizarRol` | Roles válidos: Lector y Administrador. |
| CU-17 | Vigencia de documentos | Existe, con brecha | `obtenerMetricas` (conteos por estado) | El estado "Obsoleto" está fuera del alcance y se retira. Solo "Vigente" y "Por actualizar". |
| CU-18 | Frecuencia de consultas | Existe | `obtenerMetricas.topProcesos`, `obtenerRanking` | Sin cambios de fondo. |
| CU-19 | Generar reporte | **Falta** | No existe | Hay que implementarlo: reporte de vigencia y frecuencia de consultas, descargable. |

## Lo que sale del alcance

- **Eliminar proceso:** endpoint `DELETE /processes/:id`, función `eliminarProceso`, acción de la tarjeta en la interfaz.
- **Eliminar usuario:** endpoint `DELETE /auth/usuarios/:id` y función `eliminarUsuario`.
- **Rol Editor:** en modelo, rutas, middleware, seed, interfaz y comentarios.
- **Estado Obsoleto:** en el enum del modelo de proceso, en los conteos del dashboard y en la interfaz.
- **Acción de bitácora "eliminacion":** en el enum de métricas.

## Datos que no aparecen en los casos de uso (por confirmar)

Estos campos existen en el modelo, pero ningún caso de uso los pide de forma explícita:

- `criticidad` (Alta, Media, Baja): aparece en el diagrama de clases de Diego.
- `areaResponsable`, `version`: aparecen en la ficha técnica.
- `etiquetas`: se usan en la búsqueda (aparecen en el texto de RF4 de Diego, no en los casos de uso de la V2).

Decisión pendiente: conservarlos como datos de la ficha, o retirarlos para cumplir estrictamente con los 19 casos de uso.

## Brechas de seguridad detectadas

- Las rutas de dashboard solo verifican sesión; cualquier Lector puede consultar las métricas.
- Las rutas de procesos permiten crear y actualizar a Editor, que se va a retirar.
- La ruta `/dashboard` de la interfaz no restringe por rol.
- El seed tiene contraseñas de prueba fijas (`Certus2026*`). Se mantienen, según lo acordado, pero se documentan.
