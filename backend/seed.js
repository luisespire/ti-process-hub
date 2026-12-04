/**
 * ============================================================================
 *  Script de datos iniciales (seed) - TI-Process Hub
 * ----------------------------------------------------------------------------
 *  Crea los usuarios base del sistema y un conjunto de procesos de ejemplo
 *  para probar los 6 requerimientos funcionales del MVP.
 *
 *  Uso:  npm run seed
 * ============================================================================
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Process = require('./models/Process');
const Metric = require('./models/Metric');

// Usuarios de prueba (todos con contraseña: Certus2026*)
const usuariosSemilla = [
  {
    nombre: 'Administrador TI',
    email: 'admin.ti@certus.edu.pe',
    password: 'Certus2026*',
    rol: 'Administrador',
    cargo: 'Jefe de Tecnologías de la Información',
    area: 'Tecnologías de la Información',
  },
  {
    nombre: 'Editora de Procesos',
    email: 'editor.procesos@certus.edu.pe',
    password: 'Certus2026*',
    rol: 'Editor',
    cargo: 'Analista de Procesos',
    area: 'Tecnologías de la Información',
  },
  {
    nombre: 'Lector Académico',
    email: 'lector.academico@certus.edu.pe',
    password: 'Certus2026*',
    rol: 'Lector',
    cargo: 'Asistente Académico',
    area: 'Académica',
  },
];

// Procesos de ejemplo categorizados en las tres áreas del sistema (RF3)
const procesosSemilla = [
  {
    codigo: 'TI-001',
    titulo: 'Gestión de incidencias de red en sedes CERTUS',
    descripcion:
      'Procedimiento para el registro, diagnóstico y solución de incidencias de conectividad en las sedes de la escuela, garantizando la continuidad del servicio académico.',
    objetivo:
      'Restablecer la conectividad de red en un tiempo máximo de 4 horas, dejando evidencia documentada del incidente y su solución.',
    area: 'Técnicos',
    estado: 'Vigente',
    criticidad: 'Alta',
    version: '2.1',
    responsable: 'Soporte de Infraestructura',
    areaResponsable: 'Tecnologías de la Información',
    etiquetas: ['red', 'incidencias', 'conectividad', 'soporte'],
    pasos: [
      {
        orden: 1,
        titulo: 'Registro del ticket',
        descripcion: 'Registrar la incidencia en la mesa de ayuda indicando sede, área afectada y evidencia.',
        responsable: 'Mesa de Ayuda',
      },
      {
        orden: 2,
        titulo: 'Diagnóstico inicial',
        descripcion: 'Verificar estado de switches, puntos de acceso y enlaces de fibra óptica de la sede.',
        responsable: 'Soporte de Infraestructura',
      },
      {
        orden: 3,
        titulo: 'Aplicación del correctivo',
        descripcion: 'Reiniciar equipos de red, reconfigurar VLAN o escalar al proveedor de Internet según corresponda.',
        responsable: 'Soporte de Infraestructura',
      },
      {
        orden: 4,
        titulo: 'Validación y cierre',
        descripcion: 'Confirmar con el usuario el restablecimiento del servicio y adjuntar las evidencias al ticket.',
        responsable: 'Mesa de Ayuda',
      },
    ],
  },
  {
    codigo: 'TI-002',
    titulo: 'Alta y baja de usuarios en el sistema académico',
    descripcion:
      'Define el flujo de creación, modificación y revocación de cuentas de usuario en los sistemas institucionales, asegurando el principio de mínimo privilegio.',
    objetivo: 'Garantizar que cada colaborador cuente con accesos autorizados vigentes y trazables.',
    area: 'Administrativos',
    estado: 'Vigente',
    criticidad: 'Alta',
    version: '1.4',
    responsable: 'Administrador de Sistemas',
    areaResponsable: 'Tecnologías de la Información',
    etiquetas: ['usuarios', 'accesos', 'altas', 'bajas'],
    pasos: [
      {
        orden: 1,
        titulo: 'Recepción de la solicitud',
        descripcion: 'Recibir el formato de alta o baja firmado por el jefe del área solicitante.',
        responsable: 'Mesa de Ayuda',
      },
      {
        orden: 2,
        titulo: 'Validación de información',
        descripcion: 'Verificar correo institucional, cargo y perfil de accesos requeridos.',
        responsable: 'Analista de TI',
      },
      {
        orden: 3,
        titulo: 'Configuración de la cuenta',
        descripcion: 'Crear o desactivar la cuenta en el directorio institucional y asignar los roles aprobados.',
        responsable: 'Administrador de Sistemas',
      },
      {
        orden: 4,
        titulo: 'Comunicación y archivo',
        descripcion: 'Notificar al usuario y archivar la evidencia en el repositorio de accesos.',
        responsable: 'Analista de TI',
      },
    ],
  },
  {
    codigo: 'SEG-001',
    titulo: 'Respuesta ante incidentes de seguridad de la información',
    descripcion:
      'Protocolo de detección, contención, erradicación y recuperación frente a incidentes de seguridad que afecten activos de información de CERTUS.',
    objetivo: 'Reducir el impacto de los incidentes y cumplir con los plazos de notificación institucional.',
    area: 'Seguridad',
    estado: 'Vigente',
    criticidad: 'Alta',
    version: '3.0',
    responsable: 'Oficial de Seguridad de la Información',
    areaResponsable: 'Seguridad de la Información',
    etiquetas: ['seguridad', 'incidentes', 'ciberseguridad', 'continuidad'],
    pasos: [
      {
        orden: 1,
        titulo: 'Detección y registro',
        descripcion: 'Identificar el incidente (phishing, malware, accesos indebidos) y registrar la hora de detección.',
        responsable: 'Centro de Operaciones de Seguridad',
      },
      {
        orden: 2,
        titulo: 'Contención',
        descripcion: 'Aislar los equipos comprometidos y bloquear las cuentas afectadas para limitar el alcance.',
        responsable: 'Oficial de Seguridad',
      },
      {
        orden: 3,
        titulo: 'Erradicación y recuperación',
        descripcion: 'Eliminar la amenaza, restaurar respaldos y verificar la integridad de los servicios.',
        responsable: 'Administrador de Sistemas',
      },
      {
        orden: 4,
        titulo: 'Informe post-incidente',
        descripcion: 'Documentar lecciones aprendidas y presentar el informe al Comité de Seguridad.',
        responsable: 'Oficial de Seguridad',
      },
    ],
  },
  {
    codigo: 'TI-003',
    titulo: 'Respaldo y restauración de bases de datos académicas',
    descripcion:
      'Procedimiento para la ejecución de copias de seguridad, verificación de integridad y restauración de las bases de datos de los sistemas académicos.',
    objetivo: 'Asegurar la disponibilidad y recuperabilidad de la información académica crítica.',
    area: 'Técnicos',
    estado: 'Por actualizar',
    criticidad: 'Alta',
    version: '1.0',
    responsable: 'Administrador de Base de Datos',
    areaResponsable: 'Tecnologías de la Información',
    etiquetas: ['backup', 'base de datos', 'restauración', 'continuidad'],
    pasos: [
      {
        orden: 1,
        titulo: 'Programación de la copia',
        descripcion: 'Ejecutar el respaldo completo semanal y diferencial diario según la ventana autorizada.',
        responsable: 'Administrador de Base de Datos',
      },
      {
        orden: 2,
        titulo: 'Verificación de integridad',
        descripcion: 'Validar checksums y ejecutar una restauración de prueba en el ambiente de staging.',
        responsable: 'Administrador de Base de Datos',
      },
      {
        orden: 3,
        titulo: 'Almacenamiento seguro',
        descripcion: 'Trasladar las copias al almacenamiento en nube cifrado y registrar la evidencia.',
        responsable: 'Analista de TI',
      },
    ],
  },
  {
    codigo: 'ADM-001',
    titulo: 'Inducción de nuevo personal de TI',
    descripcion:
      'Ruta de inducción institucional y técnica para el nuevo personal del área de Tecnologías de la Información.',
    objetivo: 'Reducir la curva de aprendizaje y estandarizar el conocimiento de procesos internos.',
    area: 'Administrativos',
    estado: 'Vigente',
    criticidad: 'Media',
    version: '2.0',
    responsable: 'Recursos Humanos y Jefatura de TI',
    areaResponsable: 'Tecnologías de la Información',
    etiquetas: ['inducción', 'capacitación', 'onboarding'],
    pasos: [
      {
        orden: 1,
        titulo: 'Bienvenida institucional',
        descripcion: 'Presentar la misión, valores y estructura organizacional de CERTUS.',
        responsable: 'Recursos Humanos',
      },
      {
        orden: 2,
        titulo: 'Entrega de credenciales',
        descripcion: 'Proporcionar correo institucional, credenciales de acceso y equipos asignados.',
        responsable: 'Administrador de Sistemas',
      },
      {
        orden: 3,
        titulo: 'Capacitación de procesos',
        descripcion: 'Revisar el catálogo de procesos de TI publicado en el TI-Process Hub.',
        responsable: 'Jefatura de TI',
      },
      {
        orden: 4,
        titulo: 'Evaluación final',
        descripcion: 'Aplicar la evaluación de conocimientos y registrar la conformidad del colaborador.',
        responsable: 'Recursos Humanos',
      },
    ],
  },
  {
    codigo: 'SEG-002',
    titulo: 'Gestión de accesos privilegiados',
    descripcion:
      'Control de cuentas con privilegios elevados, incluyendo su asignación temporal, revisión periódica y revocación.',
    objetivo: 'Minimizar el riesgo de uso indebido de cuentas administrativas.',
    area: 'Seguridad',
    estado: 'Por actualizar',
    criticidad: 'Alta',
    version: '1.2',
    responsable: 'Oficial de Seguridad de la Información',
    areaResponsable: 'Seguridad de la Información',
    etiquetas: ['seguridad', 'privilegios', 'accesos', 'auditoría'],
    pasos: [
      {
        orden: 1,
        titulo: 'Solicitud justificada',
        descripcion: 'Registrar la solicitud de acceso privilegiado con justificación y vigencia definida.',
        responsable: 'Jefe de Área Solicitante',
      },
      {
        orden: 2,
        titulo: 'Aprobación',
        descripcion: 'Obtener la aprobación del Oficial de Seguridad y de la Jefatura de TI.',
        responsable: 'Oficial de Seguridad',
      },
      {
        orden: 3,
        titulo: 'Habilitación temporal',
        descripcion: 'Habilitar el acceso con fecha de expiración y registro de auditoría activo.',
        responsable: 'Administrador de Sistemas',
      },
      {
        orden: 4,
        titulo: 'Revisión trimestral',
        descripcion: 'Auditar las cuentas privilegiadas y revocar aquellas sin justificación vigente.',
        responsable: 'Oficial de Seguridad',
      },
    ],
  },
  {
    codigo: 'ADM-002',
    titulo: 'Solicitud y préstamo de equipos de cómputo',
    descripcion:
      'Procedimiento para la solicitud, entrega, devolución y control de equipos de cómputo asignados al personal.',
    objetivo: 'Mantener trazabilidad del inventario tecnológico institucional.',
    area: 'Administrativos',
    estado: 'Vigente',
    criticidad: 'Baja',
    version: '1.1',
    responsable: 'Coordinación de Inventarios',
    areaResponsable: 'Logística',
    etiquetas: ['inventario', 'equipos', 'préstamo'],
    pasos: [
      {
        orden: 1,
        titulo: 'Registro de la solicitud',
        descripcion: 'Completar el formato de solicitud de equipo indicando el uso previsto.',
        responsable: 'Colaborador Solicitante',
      },
      {
        orden: 2,
        titulo: 'Aprobación del jefe de área',
        descripcion: 'Validar la necesidad y disponibilidad presupuestal del requerimiento.',
        responsable: 'Jefe de Área',
      },
      {
        orden: 3,
        titulo: 'Entrega y acta',
        descripcion: 'Entregar el equipo y firmar el acta de responsabilidad con número de serie.',
        responsable: 'Coordinación de Inventarios',
      },
    ],
  },
  {
    codigo: 'TI-004',
    titulo: 'Despliegue de aplicativos en ambiente productivo',
    descripcion:
      'Estandariza el paso a producción de los desarrollos internos, incluyendo pruebas, aprobaciones y plan de reversa.',
    objetivo: 'Desplegar cambios sin afectar la operación de los sistemas institucionales.',
    area: 'Técnicos',
    estado: 'Obsoleto',
    criticidad: 'Media',
    version: '1.0',
    responsable: 'Coordinación de Desarrollo',
    areaResponsable: 'Tecnologías de la Información',
    etiquetas: ['despliegue', 'devops', 'producción'],
    pasos: [
      {
        orden: 1,
        titulo: 'Validación en staging',
        descripcion: 'Ejecutar las pruebas funcionales y de regresión en el ambiente de staging.',
        responsable: 'Equipo de Desarrollo',
      },
      {
        orden: 2,
        titulo: 'Aprobación del cambio',
        descripcion: 'Registrar el cambio en el comité de TI y obtener la conformidad del usuario clave.',
        responsable: 'Jefatura de TI',
      },
      {
        orden: 3,
        titulo: 'Despliegue y monitoreo',
        descripcion: 'Publicar la versión, monitorear logs y ejecutar el plan de reversa si fuera necesario.',
        responsable: 'Coordinación de Desarrollo',
      },
    ],
  },
];

/**
 * Ejecuta la carga de datos iniciales.
 */
async function ejecutarSeed() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('La variable MONGO_URI no está definida en el archivo .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('[OK] Conectado a MongoDB');

    // Limpieza de colecciones para una carga reproducible
    await Promise.all([User.deleteMany({}), Process.deleteMany({}), Metric.deleteMany({})]);
    console.log('[INFO] Colecciones limpiadas (users, processes, metrics)');

    // Se crean los usuarios (el hook pre-save cifra las contraseñas)
    const usuarios = await User.create(usuariosSemilla);
    console.log(`[OK] ${usuarios.length} usuarios creados`);

    // El administrador queda como autor de los procesos de ejemplo
    const administrador = usuarios.find((usuario) => usuario.rol === 'Administrador');

    const procesos = await Process.create(
      procesosSemilla.map((proceso) => ({
        ...proceso,
        creadoPor: administrador._id,
        consultas: Math.floor(Math.random() * 60) + 5, // Simula actividad previa (RF6)
        descargas: Math.floor(Math.random() * 20),
      }))
    );
    console.log(`[OK] ${procesos.length} procesos creados`);

    const metricas = await Metric.insertMany(
      procesos.flatMap((proceso) => [
        { accion: 'visualizacion', proceso: proceso._id, usuario: administrador._id, area: proceso.area },
        { accion: 'descarga', proceso: proceso._id, usuario: administrador._id, area: proceso.area },
      ])
    );
    console.log(`[OK] ${metricas.length} métricas registradas`);

    console.log('\n=========== CREDENCIALES DE PRUEBA ===========');
    usuariosSemilla.forEach((usuario) => {
      console.log(`${usuario.rol.padEnd(14)} -> ${usuario.email} | ${usuario.password}`);
    });
    console.log('=============================================\n');

    await mongoose.connection.close();
    console.log('[OK] Seed finalizado correctamente');
    process.exit(0);
  } catch (error) {
    console.error(`[ERROR] Falló la ejecución del seed: ${error.message}`);
    await mongoose.connection.close();
    process.exit(1);
  }
}

ejecutarSeed();
