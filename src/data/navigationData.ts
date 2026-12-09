/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NavigationItem, NavigationSection, RouteId } from '../types/navigation';
import { seccionActiva } from '../modules/secciones.config';

export const NAVIGATION_ITEMS: NavigationItem[] = [
  // General
  {
    id: 'dashboard',
    name: 'Dashboard',
    path: '/dashboard',
    iconName: 'LayoutDashboard',
    group: 'General',
    description: 'Panel de control principal del Sistema Integral de Inventario y Logística.',
    summary: 'Vista panorámica de métricas, accesos directos y monitoreo general de la operación.',
    scopeNotes: [
      'Resumen de indicadores clave de existencias y pedidos',
      'Monitoreo del estado de envíos y recepciones',
      'Alertas tempranas de incidencias o desabasto',
      'Accesos directos a los módulos operativos'
    ],
    isProvisional: false,
  },

  // Gestión de inventario
  {
    id: 'catalogo-maestro',
    name: 'Catálogo Maestro',
    path: '/catalogo-maestro',
    iconName: 'BookOpen',
    group: 'Gestión de inventario',
    description: 'Catálogo institucional único y estandarizado de productos, insumos, bienes y activos.',
    summary: 'Centralización de fichas técnicas, códigos institucionales, clasificaciones y especificaciones de insumos.',
    scopeNotes: [
      'Estandarización de claves y nomenclatura institucional',
      'Categorización de insumos médicos, tecnológicos y de apoyo social',
      'Especificaciones técnicas, unidades de medida y presentaciones',
      'Control de versiones y altas de nuevos productos autorizados'
    ],
    isProvisional: false,
  },
  {
    id: 'catalogo-clues',
    name: 'Catálogo CLUES',
    path: '/catalogo-clues',
    iconName: 'Building2',
    group: 'Gestión de inventario',
    description: 'Directorio institucional de la Clave Única de Establecimientos de Salud (CLUES).',
    summary: 'Directorio nacional de unidades de salud, hospitales, centros médicos y jurisdicciones sanitarias georreferenciadas.',
    scopeNotes: [
      'Registro unificado de 37 atributos oficiales por unidad de salud',
      'Georreferenciación con coordenadas decimales (latitud/longitud)',
      'Clasificación por tipología, nivel de atención y estatus de operación',
      'Importación masiva desde plantillas Excel/CSV y exportación filtrada'
    ],
    isProvisional: false,
  },
  {
    id: 'catalogo-proveedores',
    name: 'Catálogo de Proveedores',
    path: '/catalogo-proveedores',
    iconName: 'Users',
    group: 'Gestión de inventario',
    description: 'Directorio institucional de proveedores autorizados, fabricantes y laboratorios.',
    summary: 'Centralización de datos fiscales, categorías y contactos de proveedores.',
    scopeNotes: [
      'Registro unificado de proveedores y RFCs',
      'Categorización por insumos médicos, tecnología y logística',
      'Control de estatus y fichas de contacto'
    ],
    isProvisional: false,
  },
  {
    id: 'catalogo-bodegas',
    name: 'Catálogo de Bodegas',
    path: '/catalogo-bodegas',
    iconName: 'Warehouse',
    group: 'Gestión de inventario',
    description: 'Estructura y parametrización de almacenes centrales, regionales y satelitales.',
    summary: 'Directorio de bodegas y centros de distribución con capacidad y responsables.',
    scopeNotes: [
      'Registro de almacenes y bodegas operativas',
      'Capacidad en metros cuadrados y ubicación geográfica',
      'Asignación de responsables por centro de distribución'
    ],
    isProvisional: false,
  },
  {
    id: 'inventario',
    name: 'Inventario',
    path: '/inventario',
    iconName: 'Boxes',
    group: 'Gestión de inventario',
    description: 'Gestión de existencias, ubicaciones en almacenes y disponibilidad en tiempo real.',
    summary: 'Control de stocks físicos, almacenes centrales y satelitales, lotes y fechas de caducidad.',
    scopeNotes: [
      'Monitoreo de existencias por almacén y sede institucional',
      'Control de lotes, series y caducidades',
      'Registro de entradas, salidas, mermas y ajustes de inventario',
      'Reglas de stock mínimo, punto de reorden y alertas de desabasto'
    ],
    isProvisional: false,
  },

  // Gestión de solicitudes
  {
    id: 'solicitudes',
    name: 'Solicitudes',
    path: '/solicitudes',
    iconName: 'FileText',
    group: 'Gestión de solicitudes',
    description: 'Administración y levantamiento de pedidos y requerimientos de insumos por sedes y programas.',
    summary: 'Canal formal para la petición de materiales, suministros y equipamiento por parte de las unidades operativas.',
    scopeNotes: [
      'Registro estructurado de solicitudes por programa institucional',
      'Justificación operativa y asignación presupuestal',
      'Seguimiento del estado de la solicitud en tiempo real',
      'Historial de pedidos por unidad y solicitante'
    ],
    isProvisional: false,
  },
  {
    id: 'validacion',
    name: 'Validación',
    path: '/validacion',
    iconName: 'CheckCircle2',
    group: 'Gestión de solicitudes',
    description: 'Flujo de revisión, autorización y aprobación técnica de solicitudes de insumos.',
    summary: 'Módulo de gobernanza para la autorización escalonada según montos, disponibilidad y roles.',
    scopeNotes: [
      'Revisión de solicitudes pendientes por coordinadores y directores',
      'Validación de disponibilidad en almacén antes de autorizar',
      'Mecanismos de aprobación, rechazo con justificación o solicitud de ajustes',
      'Registro de firmas electrónicas y bitácora de autorizaciones'
    ],
    isProvisional: false,
  },

  // Gestión logística
  {
    id: 'envios',
    name: 'Envíos',
    path: '/envios',
    iconName: 'Truck',
    group: 'Gestión logística',
    description: 'Prepara y controla los envíos autorizados hacia las sedes operativas. Registra el surtido, transporte, documentación y número de guía. Para comenzar, consulta los envíos pendientes de preparación o registra una nueva guía.',
    summary: 'Control del proceso de embarque, asignación de transportes y guías de rastreo logístico.',
    scopeNotes: [
      'Generación de órdenes de empaque y listas de surtido (picking)',
      'Asignación de paqueterías, transporte propio o consolidado',
      'Registro de números de guía y documentación de traslado',
      'Monitoreo del trayecto y tiempos estimados de arribo (ETA)'
    ],
    isProvisional: false,
  },
  {
    id: 'entregas',
    name: 'Entregas',
    path: '/entregas',
    iconName: 'PackageCheck',
    group: 'Gestión logística',
    description: 'Confirma la recepción de los productos enviados y verifica las cantidades, condiciones y evidencias de entrega. Para comenzar, consulta una entrega pendiente y registra la recepción completa, parcial o con incidencia.',
    summary: 'Cierre del ciclo logístico con verificación de mercancía y firma de conformidad.',
    scopeNotes: [
      'Confirmación de recepción en centros de salud y unidades comunitarias',
      'Cotejo físico contra orden de entrega e insumos recibidos',
      'Carga de evidencias fotográficas y acuses de recibo firmados',
      'Actualización inmediata del estatus del inventario en destino'
    ],
    isProvisional: false,
  },

  // Operación y seguimiento
  {
    id: 'seguimiento',
    name: 'Seguimiento operativo',
    path: '/seguimiento',
    iconName: 'Activity',
    group: 'Operación y seguimiento',
    description: 'Monitoreo en tiempo real del ciclo de vida y trazabilidad de los movimientos logísticos.',
    summary: 'Línea de tiempo integral que conecta solicitud, autorización, salida, tránsito y recepción.',
    scopeNotes: [
      'Trazabilidad punta a punta de cualquier insumo o solicitud',
      'Identificación de cuellos de botella en la cadena de distribución',
      'Alertas operativas por retrasos en tránsito o validación',
      'Vistas consolidadas para coordinación operativa nacional'
    ],
    isProvisional: true,
  },
  {
    id: 'incidencias',
    name: 'Incidencias',
    path: '/incidencias',
    iconName: 'AlertTriangle',
    group: 'Operación y seguimiento',
    description: 'Registro, atención y resolución de anomalías, daños, faltantes o retrasos en la operación.',
    summary: 'Gestión de tickets de incidencia para asegurar calidad y resolución oportuna de problemas logísticos.',
    scopeNotes: [
      'Reporte de averías, faltantes, paquetes dañados o entregas erróneas',
      'Asignación de responsables de resolución operativa',
      'Carga de evidencias documentales y fotográficas del incidente',
      'Métricas de tiempo de respuesta y resolución de contingencias'
    ],
    isProvisional: true,
  },
  {
    id: 'tickets-mesa',
    name: 'Tickets de Mesa',
    path: '/tickets-mesa',
    iconName: 'HelpCircle',
    group: 'Operación y seguimiento',
    description: 'Mesa de ayuda y soporte técnico para atención de solicitudes, dudas y reportes de usuario.',
    summary: 'Gestión centralizada de tickets de soporte y servicio técnico de la plataforma SIIL.',
    scopeNotes: [
      'Registro de tickets por usuario, unidad o sede',
      'Clasificación por prioridad y categoría de soporte',
      'Seguimiento de estatus (Abierto, En proceso, Resuelto)',
      'Asignación de analistas y tiempo de respuesta'
    ],
    isProvisional: false,
  },
  {
    id: 'recolecciones',
    name: 'Recolecciones',
    path: '/recolecciones',
    iconName: 'RotateCcw',
    group: 'Operación y seguimiento',
    description: 'Logística inversa para retorno de insumos, equipos en préstamo o material en desuso.',
    summary: 'Coordinación y control del regreso de bienes desde sedes de campo hacia almacén central.',
    scopeNotes: [
      'Programación de recolecciones en puntos de atención',
      'Generación de guías de retorno y resguardo temporal',
      'Verificación física de bienes recolectados al reingresar a almacén',
      'Trazabilidad de la custodia durante el traslado de regreso'
    ],
    isProvisional: true,
  },
  {
    id: 'diagnostico',
    name: 'Diagnóstico y disposición',
    path: '/diagnostico',
    iconName: 'Wrench',
    group: 'Operación y seguimiento',
    description: 'Evaluación técnica de equipos retornados, mantenimiento y determinación de destino final.',
    summary: 'Dictaminación técnica para reacondicionamiento, baja definitiva, reciclaje o reintegración a inventario.',
    scopeNotes: [
      'Evaluación técnica del estado físico y funcional de equipos devueltos',
      'Emisión de dictámenes técnicos y fichas de mantenimiento',
      'Proceso de reintegración a existencias disponibles tras reparación',
      'Registro de bajas definitivas y disposición responsable de residuos'
    ],
    isProvisional: true,
  },

  // Análisis
  {
    id: 'reportes',
    name: 'Reportes e indicadores',
    path: '/reportes',
    iconName: 'BarChart3',
    group: 'Análisis',
    description: 'Generación de reportes analíticos, tableros ejecutivos e indicadores de desempeño logístico.',
    summary: 'Inteligencia operativa para la toma de decisiones basada en datos históricos y operativos.',
    scopeNotes: [
      'Indicadores de rotación de inventarios y niveles de servicio',
      'Métricas de tiempos de ciclo: solicitud a entrega',
      'Reportes de distribución por programa social y entidad geográfica',
      'Exportación en formatos ejecutivos (PDF, Excel, CSV)'
    ],
    isProvisional: true,
  },

  // Configuración
  {
    id: 'administracion',
    name: 'Administración',
    path: '/administracion',
    iconName: 'Settings',
    group: 'Configuración',
    description: 'Configuración general de parámetros, catálogo de sedes, almacenes y perfiles de usuario.',
    summary: 'Control maestro de la plataforma, roles institucionales y preparación para Salud Inteligente.',
    scopeNotes: [
      'Gestión de almacenes, centros de costo y sedes operativas',
      'Matriz de roles y permisos institucionales',
      'Configuración de parámetros globales del sistema SIIL',
      'Preparación de conectores y credenciales para Salud Inteligente'
    ],
    isProvisional: true,
  },
];

export const NAVIGATION_SECTIONS: NavigationSection[] = [
  {
    group: 'General',
    items: NAVIGATION_ITEMS.filter((i) => seccionActiva(i.id) && i.group === 'General'),
  },
  {
    group: 'Gestión de inventario',
    items: NAVIGATION_ITEMS.filter((i) => seccionActiva(i.id) && i.group === 'Gestión de inventario'),
  },
  {
    group: 'Gestión de solicitudes',
    items: NAVIGATION_ITEMS.filter((i) => seccionActiva(i.id) && i.group === 'Gestión de solicitudes'),
  },
  {
    group: 'Gestión logística',
    items: NAVIGATION_ITEMS.filter((i) => seccionActiva(i.id) && i.group === 'Gestión logística'),
  },
  {
    group: 'Operación y seguimiento',
    items: NAVIGATION_ITEMS.filter((i) => seccionActiva(i.id) && i.group === 'Operación y seguimiento'),
  },
  {
    group: 'Análisis',
    items: NAVIGATION_ITEMS.filter((i) => seccionActiva(i.id) && i.group === 'Análisis'),
  },
  {
    group: 'Configuración',
    items: NAVIGATION_ITEMS.filter((i) => seccionActiva(i.id) && i.group === 'Configuración'),
  },
];

export function getNavigationItem(id: RouteId): NavigationItem | undefined {
  return NAVIGATION_ITEMS.find((item) => item.id === id);
}

export function getNavigationItemByPath(path: string): NavigationItem | undefined {
  const cleanPath = path.replace(/\/+$/, '') || '/';
  if (cleanPath === '/' || cleanPath === '') {
    return undefined; // handled as home
  }
  return NAVIGATION_ITEMS.find((item) => item.path === cleanPath);
}
