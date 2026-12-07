import { Solicitud, EvidenciaDireccion, AutoridadValidacion } from '../types/solicitudes';
import { NotificationService } from './notificationService';

export const INICIALES_ESTADOS: Record<string, string> = {
  'Aguascalientes': 'AGS',
  'Baja California': 'BC',
  'Baja California Sur': 'BCS',
  'Campeche': 'CAM',
  'Chiapas': 'CHP',
  'Chihuahua': 'CHH',
  'Ciudad de México': 'CDMX',
  'Coahuila': 'COA',
  'Colima': 'COL',
  'Durango': 'DUR',
  'Estado de México': 'MEX',
  'Guanajuato': 'GTO',
  'Guerrero': 'GRO',
  'Hidalgo': 'HID',
  'Jalisco': 'JAL',
  'Michoacán': 'MIC',
  'Morelos': 'MOR',
  'Nayarit': 'NAY',
  'Nuevo León': 'NL',
  'Oaxaca': 'OAX',
  'Puebla': 'PUE',
  'Querétaro': 'QRO',
  'Quintana Roo': 'ROO',
  'San Luis Potosí': 'SLP',
  'Sinaloa': 'SIN',
  'Sonora': 'SON',
  'Tabasco': 'TAB',
  'Tamaulipas': 'TAM',
  'Tlaxcala': 'TLA',
  'Veracruz': 'VER',
  'Yucatán': 'YUC',
  'Zacatecas': 'ZAC',
};

export function obtenerInicialesEstado(entidadFederativa?: string): string {
  if (!entidadFederativa) return 'MEX';
  if (INICIALES_ESTADOS[entidadFederativa]) return INICIALES_ESTADOS[entidadFederativa];
  const clean = entidadFederativa
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return clean.substring(0, 3) || 'MEX';
}

export function obtenerInicialesInstituto(institucion?: string): string {
  if (!institucion) return 'IMSS';
  const norm = institucion.toUpperCase();
  if (norm.includes('BIENESTAR')) return 'IMSS';
  if (norm.includes('IMSS')) return 'IMSS';
  if (norm.includes('SALUD') || norm.includes('SSA') || norm.includes('SECRETARÍA') || norm.includes('SECRETARIA')) return 'SSA';

  const clean = institucion
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return clean.substring(0, 4) || 'IMSS';
}

export function formatearFechaFolio(fechaStr?: string): string {
  if (!fechaStr) return '01/01/2026';
  // Si ya viene como DD/MM/YYYY
  if (fechaStr.includes('/')) return fechaStr.slice(0, 10);
  // Si viene como YYYY-MM-DD
  if (fechaStr.includes('-')) {
    const cleanStr = fechaStr.split(' ')[0];
    const parts = cleanStr.split('-');
    if (parts.length === 3) {
      const [yyyy, mm, dd] = parts;
      return `${dd.padStart(2, '0')}/${mm.padStart(2, '0')}/${yyyy}`;
    }
  }
  return '01/01/2026';
}

export function generarFolioSolicitud(entidadFederativa?: string, institucion?: string, fechaStr?: string): string {
  const abrevEstado = obtenerInicialesEstado(entidadFederativa);
  const abrevInst = obtenerInicialesInstituto(institucion);
  const fecha = formatearFechaFolio(fechaStr);
  return `SOL-${abrevEstado}-${abrevInst}-${fecha}`;
}

export interface ValidacionCatalogoResultado {
  catalogado: boolean;
  activo: boolean;
  producto: any | null;
  motivo: string;
}

export function validarPartidaEnCatalogoMaestro(
  item: { productoId?: string; idCvp?: string; productoCodigo?: string; productoNombre?: string },
  productosCatalogo: any[]
): ValidacionCatalogoResultado {
  if (!productosCatalogo || !Array.isArray(productosCatalogo)) {
    return { catalogado: false, activo: false, producto: null, motivo: 'Catálogo Maestro no disponible' };
  }

  const prod = productosCatalogo.find((p) => {
    if (item.productoId && (p.id === item.productoId || p.idProducto === item.productoId)) return true;
    if (item.idCvp && (p.idCvp === item.idCvp || p.idCvpPrincipal === item.idCvp)) return true;
    if (item.productoCodigo && p.codigoOriginal === item.productoCodigo) return true;
    if (item.productoNombre && p.nombreEstandarizado && p.nombreEstandarizado.toLowerCase().trim() === item.productoNombre.toLowerCase().trim()) return true;
    return false;
  });

  if (!prod) {
    return { catalogado: false, activo: false, producto: null, motivo: 'El producto no existe en el Catálogo Maestro' };
  }

  if (prod.estado !== 'Activo') {
    return { catalogado: true, activo: false, producto: prod, motivo: 'El producto existe pero se encuentra INACTIVO en el Catálogo Maestro' };
  }

  return { catalogado: true, activo: true, producto: prod, motivo: 'Producto catalogado y activo' };
}


let MOCK_SOLICITUDES: Solicitud[] = [
  {
    id: 'sol-val-01',
    folio: 'SOL-JAL-IMSS-12/11/2026',
    fechaSolicitud: '2026-11-12 10:00',
    tipoSolicitud: 'Primera entrega',
    prioridad: 'Alta',
    alianza: 'Programa CASALUD - Prevención Crónica',
    institucion: 'IMSS BIENESTAR',
    entidadFederativa: 'Jalisco',
    unidadSalud: 'Hospital Regional de Zapopan',
    motivoJustificacion: 'Dotación inicial de glucómetros y tiras reactivas para programa de control metabólico.',
    tipoEntregaLogistica: 'Directa a Unidad de Salud',
    puntoEntrega: 'Almacén de Hospital',
    responsableOperativoGeneral: 'Dr. Roberto Gomez',
    entidadRecepcion: 'Jalisco',
    responsableDestinatario: 'Dr. Roberto Gomez',
    cargoDestinatario: 'Director Médico',
    telefonoDestinatario: '33 3614 2000',
    emailDestinatario: 'rgomez@jalisco.gob.mx',
    domicilioEntrega: 'Av. Hidalgo 1235, Centro, Zapopan',
    municipioAlcaldia: 'Zapopan',
    codigoPostal: '45100',
    entidadFederativaEntrega: 'Jalisco',
    items: [
      {
        id: 'item-val-01',
        productoId: 'SIIL-P0009-0001',
        productoCodigo: 'SIIL-P0009',
        idCvp: 'SIIL-P0009',
        productoNombre: 'Glucómetro',
        tipo: 'Equipo',
        categoria: 'Equipamiento Médico',
        subcategoria: 'Equipo médico',
        presentacion: 'Caja',
        cantidadSolicitada: 15,
      },
    ],
    distribuciones: [],
    solicitanteNombre: 'Dr. Roberto Gomez',
    solicitanteCargo: 'Coordinador Regional Jalisco',
    solicitanteFecha: '2026-11-12',
    usuarioCaptura: 'rgomez@carlosslim.org',
    estado: 'Pendiente de validación',
    historial: [
      {
        id: 'hist-val-01',
        fechaHora: '2026-11-12 10:00',
        usuario: 'Dr. Roberto Gomez',
        accion: 'Envío de solicitud para revisión logística',
        estadoNuevo: 'Pendiente de validación',
      },
    ],
  },
  {
    id: 'sol-val-02',
    folio: 'SOL-NL-SSA-13/11/2026',
    fechaSolicitud: '2026-11-13 09:15',
    tipoSolicitud: 'Resurtimiento',
    prioridad: 'Urgente',
    alianza: 'Alianza Tamiz Neonatal Ampliado MIDO',
    institucion: 'Secretaría de Salud',
    entidadFederativa: 'Nuevo León',
    unidadSalud: 'Hospital Metropolitano Dr. Bernardo Sepúlveda',
    motivoJustificacion: 'Revisión técnica de portafolios MIDO para tamizaje neonatal.',
    tipoEntregaLogistica: 'Directa a Unidad de Salud',
    puntoEntrega: 'Área de Pediatría',
    responsableOperativoGeneral: 'Lic. Ana Karen Garza',
    entidadRecepcion: 'Nuevo León',
    responsableDestinatario: 'Lic. Ana Karen Garza',
    cargoDestinatario: 'Jefa de Enfermería',
    telefonoDestinatario: '81 8350 0000',
    emailDestinatario: 'agarza@nuevoleon.gob.mx',
    domicilioEntrega: 'Av. Adolfo López Mateos s/n, San Nicolás de los Garza',
    municipioAlcaldia: 'San Nicolás de los Garza',
    codigoPostal: '66480',
    entidadFederativaEntrega: 'Nuevo León',
    items: [
      {
        id: 'item-val-02',
        productoId: 'SIIL-P0012-0001',
        productoCodigo: 'SIIL-P0012',
        idCvp: 'SIIL-P0012',
        productoNombre: 'Mochila MIDO',
        tipo: 'Equipo',
        categoria: 'Equipamiento y Sistemas MIDO',
        subcategoria: 'Contenedor / estructura',
        presentacion: 'Mochila',
        cantidadSolicitada: 8,
      },
    ],
    distribuciones: [],
    solicitanteNombre: 'Lic. Ana Karen Garza',
    solicitanteCargo: 'Gestora Estatal',
    solicitanteFecha: '2026-11-13',
    usuarioCaptura: 'agarza@carlosslim.org',
    estado: 'En revisión',
    historial: [
      {
        id: 'hist-val-02',
        fechaHora: '2026-11-13 09:15',
        usuario: 'Lic. Ana Karen Garza',
        accion: 'Envío de solicitud',
        estadoNuevo: 'Pendiente de validación',
      },
      {
        id: 'hist-val-03',
        fechaHora: '2026-11-13 11:30',
        usuario: 'Ing. Enrique Juárez Mora',
        accion: 'Asignación a revisión técnica',
        estadoAnterior: 'Pendiente de validación',
        estadoNuevo: 'En revisión',
        observaciones: 'En proceso de verificación de inventario en Bodega 3.',
      },
    ],
  },
  {
    id: 'sol-val-03',
    folio: 'SOL-CHH-IMSS-10/11/2026',
    fechaSolicitud: '2026-11-10 14:20',
    tipoSolicitud: 'Reposición',
    prioridad: 'Normal',
    alianza: 'Red de Diagnóstico Clínico Rápido',
    institucion: 'IMSS',
    entidadFederativa: 'Chihuahua',
    unidadSalud: 'Hospital General Regional No. 1 Chihuahua',
    motivoJustificacion: 'Solicitud de oxímetros y baumanómetros con dictamen de disponibilidad parcial.',
    tipoEntregaLogistica: 'Directa a Unidad de Salud',
    puntoEntrega: 'Almacén de Hospital',
    responsableOperativoGeneral: 'Ing. Mario Estrada',
    entidadRecepcion: 'Chihuahua',
    responsableDestinatario: 'Ing. Mario Estrada',
    cargoDestinatario: 'Jefe de Biomédica',
    telefonoDestinatario: '614 429 0400',
    emailDestinatario: 'mestrada@imss.gob.mx',
    domicilioEntrega: 'Av. Universidad s/n, Centro, Chihuahua',
    municipioAlcaldia: 'Chihuahua',
    codigoPostal: '31000',
    entidadFederativaEntrega: 'Chihuahua',
    items: [
      {
        id: 'item-val-03',
        productoId: 'SIIL-P0008-0001',
        productoCodigo: 'SIIL-P0008-0001',
        idCvp: 'SIIL-P0008',
        productoNombre: 'Oxímetro de Pulso Digital Contec CMS50D',
        tipo: 'Equipo',
        categoria: 'Equipamiento Médico',
        subcategoria: 'Monitoreo y Diagnóstico',
        presentacion: 'Pieza',
        cantidadSolicitada: 10,
      },
    ],
    distribuciones: [],
    solicitanteNombre: 'Ing. Mario Estrada',
    solicitanteCargo: 'Ingeniero Biomédico Estatal',
    solicitanteFecha: '2026-11-10',
    usuarioCaptura: 'mestradas@carlosslim.org',
    estado: 'Autorizada parcialmente',
    dictamenLogistico: {
      resultadoGeneralDisponibilidad: 'Parcial',
      itemsDictamen: [
        {
          itemId: 'item-val-03',
          productoId: 'SIIL-P0008-0001',
          productoCodigo: 'SIIL-P0008-0001',
          idCvp: 'SIIL-P0008',
          productoNombre: 'Oxímetro de Pulso Digital Contec CMS50D',
          cantidadSolicitada: 10,
          cantidadDisponibleTotal: 4,
          cantidadAutorizada: 4,
          cantidadNoAutorizada: 6,
          bodegaOrigenPropuesta: 'Bodega 3',
        },
      ],
    },
    historial: [
      {
        id: 'hist-val-04',
        fechaHora: '2026-11-10 14:20',
        usuario: 'Ing. Mario Estrada',
        accion: 'Envío de solicitud',
        estadoNuevo: 'Pendiente de validación',
      },
      {
        id: 'hist-val-05',
        fechaHora: '2026-11-10 17:00',
        usuario: 'Ing. Enrique Juárez Mora',
        accion: 'Dictamen de disponibilidad parcial',
        estadoAnterior: 'En revisión',
        estadoNuevo: 'Autorizada parcialmente',
        observaciones: 'Se autorizan 4 unidades de stock disponible en Bodega 3. 6 pendientes de reabastecimiento.',
      },
    ],
  },
  {
    id: 'sol-val-04',
    folio: 'SOL-GRO-SSA-09/11/2026',
    fechaSolicitud: '2026-11-09 11:00',
    tipoSolicitud: 'Primera entrega',
    prioridad: 'Alta',
    alianza: 'Fundación Carlos Slim - Salud',
    institucion: 'Secretaría de Salud',
    entidadFederativa: 'Guerrero',
    unidadSalud: 'Hospital General de Acapulco',
    motivoJustificacion: 'Solicitud de equipos de cómputo para red de telemedicina devuelta por aclaración de CLUES.',
    tipoEntregaLogistica: 'Directa a Unidad de Salud',
    puntoEntrega: 'Dirección de Hospital',
    responsableOperativoGeneral: 'Dra. Sofía Almonte',
    entidadRecepcion: 'Guerrero',
    responsableDestinatario: 'Dra. Sofía Almonte',
    cargoDestinatario: 'Directora',
    telefonoDestinatario: '744 484 0000',
    emailDestinatario: 'salmonte@guerrero.gob.mx',
    domicilioEntrega: 'Av. Costera Miguel Alemán s/n, Acapulco',
    municipioAlcaldia: 'Acapulco de Juárez',
    codigoPostal: '39300',
    entidadFederativaEntrega: 'Guerrero',
    items: [
      {
        id: 'item-val-04',
        productoId: 'SIIL-P0004-0001',
        productoCodigo: 'SIIL-P0004-0001',
        idCvp: 'SIIL-P0004',
        productoNombre: 'Laptop HP Pro 14"',
        tipo: 'Equipo',
        categoria: 'Tecnología y Cómputo',
        subcategoria: 'Equipo de cómputo',
        presentacion: 'Caja',
        cantidadSolicitada: 5,
      },
    ],
    distribuciones: [],
    solicitanteNombre: 'Dra. Sofía Almonte',
    solicitanteCargo: 'Directora General',
    solicitanteFecha: '2026-11-09',
    usuarioCaptura: 'salmonte@carlosslim.org',
    estado: 'Requiere ajuste',
    historial: [
      {
        id: 'hist-val-06',
        fechaHora: '2026-11-09 11:00',
        usuario: 'Dra. Sofía Almonte',
        accion: 'Envío de solicitud',
        estadoNuevo: 'Pendiente de validación',
      },
      {
        id: 'hist-val-07',
        fechaHora: '2026-11-09 16:15',
        usuario: 'Ing. Enrique Juárez Mora',
        accion: 'Devolución para ajuste',
        estadoAnterior: 'Pendiente de validación',
        estadoNuevo: 'Requiere ajuste',
        observaciones: 'El código CLUES proporcionado no coincide con la unidad médica activa en el catálogo nacional.',
      },
    ],
  },
  {
    id: 'sol-001',
    folio: 'SOL-OAX-IMSS-01/11/2026',
    fechaSolicitud: '2026-11-01 09:30',
    tipoSolicitud: 'Primera entrega',
    prioridad: 'Alta',
    alianza: 'Fundación Carlos Slim - Salud',
    institucion: 'IMSS BIENESTAR',
    entidadFederativa: 'Oaxaca',
    unidadSalud: 'Hospital General Dr. Aurelio Valdivieso',
    motivoJustificacion: 'Fortalecimiento de equipamiento de ultrasonografía para atención comunitaria maternal.',
    tipoEntregaLogistica: 'Directa a Unidad de Salud',
    puntoEntrega: 'Almacén General de Hospital',
    responsableOperativoGeneral: 'Dr. Fernando Maza',
    entidadRecepcion: 'Oaxaca',
    responsableDestinatario: 'Dr. Fernando Maza',
    cargoDestinatario: 'Director de Hospital',
    telefonoDestinatario: '951 516 3400',
    emailDestinatario: 'fmaza@saludoaxaca.gob.mx',
    domicilioEntrega: 'Calz. Porfirio Díaz 400, Reforma, 68050 Oaxaca de Juárez',
    municipioAlcaldia: 'Oaxaca de Juárez',
    codigoPostal: '68050',
    entidadFederativaEntrega: 'Oaxaca',
    items: [
      {
        id: 'item-101',
        productoId: 'prod-001',
        idCvp: 'CVP-EQ-01',
        productoCodigo: 'EQ-MED-001',
        productoNombre: 'Ultrasonido Portátil Chison Eco 5',
        tipo: 'Equipo',
        categoria: 'Diagnóstico',
        subcategoria: 'Imagenología',
        presentacion: 'Pieza',
        cantidadSolicitada: 2,
      },
      {
        id: 'item-102',
        productoId: 'prod-002',
        idCvp: 'CVP-INS-12',
        productoCodigo: 'INS-MED-012',
        productoNombre: 'Gel Conductor Ultrasonido 5L',
        tipo: 'Insumo',
        categoria: 'Consumibles',
        subcategoria: 'Imagen',
        presentacion: 'Bidón 5L',
        cantidadSolicitada: 10,
      },
    ],
    distribuciones: [],
    solicitanteNombre: 'Lic. María Elena Torres',
    solicitanteCargo: 'Coordinadora de Programas de Salud',
    solicitanteFecha: '2026-11-01',
    usuarioCaptura: 'mtorres@carlosslim.org',
    estado: 'Autorizada',
    dictamenLogistico: {
      validacionesDireccion: [
        {
          id: 'ev-001',
          autoridad: 'RTC',
          usuarioRegistra: 'RTC - Director General',
          resultado: 'Validada',
          fechaHora: '2026-11-01 11:00',
          tipoEvidencia: 'Acta Firmada y Fotografía de VoBo',
          referenciaDocumento: 'VOBO-RTC-2026-88',
          observaciones: 'Visto bueno concedido por el Director General RTC conforme a prioridades institucionales.',
          evidenciaUrl: '/assets/aistudio/image_ae42ee6d.png',
        },
      ],
      resultadoDireccionGeneral: 'Validada',
      tieneAprobacionDireccion: true,
      resultadoGeneralDisponibilidad: 'Total',
      itemsDictamen: [
        {
          itemId: 'item-101',
          productoId: 'prod-001',
          productoCodigo: 'EQ-MED-001',
          idCvp: 'CVP-EQ-01',
          productoNombre: 'Ultrasonido Portátil Chison Eco 5',
          cantidadSolicitada: 2,
          cantidadDisponibleTotal: 15,
          cantidadAutorizada: 2,
          cantidadNoAutorizada: 0,
          bodegaOrigenPropuesta: 'Bodega Central Toluca',
        },
        {
          itemId: 'item-102',
          productoId: 'prod-002',
          productoCodigo: 'INS-MED-012',
          idCvp: 'CVP-INS-12',
          productoNombre: 'Gel Conductor Ultrasonido 5L',
          cantidadSolicitada: 10,
          cantidadDisponibleTotal: 120,
          cantidadAutorizada: 10,
          cantidadNoAutorizada: 0,
          bodegaOrigenPropuesta: 'Bodega Central Toluca',
        },
      ],
    },
    historial: [],
  },
  {
    id: 'sol-cdmx-bascula-2026',
    folio: 'SOL-CDMX-IMSS-11/11/2026',
    fechaSolicitud: '2026-11-11 15:00',
    tipoSolicitud: 'Reposición',
    prioridad: 'Normal',
    alianza: 'Alianza Salud Materna y Neonatal',
    institucion: 'IMSS BIENESTAR',
    entidadFederativa: 'Ciudad de México',
    unidadSalud: 'Satelite',
    consecutivoInterno: 'SEC-2026-BAS-001',
    motivoJustificacion: 'Necesitamos sustituir una Báscula del modulo mido 187123, ya que subrio deterioro de la parte del Displaym ya no marca cuando el paciente se sube a la báscula',
    tipoEntregaLogistica: 'Directa a Unidad de Salud',
    puntoEntrega: 'Unidad de Salud Satelite',
    responsableOperativoGeneral: 'Enrique Juárez Mora',
    entidadRecepcion: 'Ciudad de México',
    referenciaPunto: 'Módulo MIDO 187123',
    responsableDestinatario: 'Enrique Juárez Mora',
    cargoDestinatario: 'Administrador del Sistema SIIL',
    telefonoDestinatario: '55 5555 1234',
    emailDestinatario: 'ejmora@fundacioncarlosslim.org',
    domicilioEntrega: 'Av. Satélite S/N, Naucalpan',
    municipioAlcaldia: 'Naucalpan',
    codigoPostal: '53100',
    entidadFederativaEntrega: 'Ciudad de México',
    referenciasIndicaciones: 'Entregar en Módulo MIDO 187123',
    items: [
      {
        id: 'item-bas-001',
        productoId: 'SIIL-P0007-0001',
        productoCodigo: 'SIIL-P0007-0001',
        idCvp: 'SIIL-P0007',
        productoNombre: 'Báscula digital | Módulo',
        tipo: 'Equipo',
        categoria: 'Equipamiento y Sistemas MIDO',
        subcategoria: 'Módulo MIDO',
        presentacion: 'Individual',
        marca: 'SECA',
        modeloVersion: '803',
        cantidadSolicitada: 1,
        observaciones: 'Báscula médica para módulo MIDO 187123.',
      },
    ],
    distribuciones: [
      {
        id: 'dist-bas-001',
        itemId: 'item-bas-001',
        productoId: 'SIIL-P0007-0001',
        productoCodigo: 'SIIL-P0007-0001',
        productoNombre: 'Báscula digital | Módulo',
        cantidadSolicitada: 1,
        cantidadAsignada: 1,
        entidadFederativaDestino: 'Ciudad de México',
        unidadSaludDestino: 'Satelite',
        cluesIdentificador: 'CDMXIMSS0098',
        responsableOperativo: 'Enrique Juárez Mora',
        observaciones: 'Sustitución por falla en display.',
      },
    ],
    solicitanteNombre: 'Enrique Juárez Mora',
    solicitanteCargo: 'Administrador del Sistema SIIL',
    solicitanteFecha: '2026-11-11',
    usuarioCaptura: 'ejmora@fundacioncarlosslim.org',
    evidenciaDescripcion: 'Petición de sustitución de báscula por falla en pantalla de módulo MIDO 187123.',
    evidenciaNombreArchivo: 'Evidencia_Bascula_FallaDisplay.jpg',
    evidenciaImagen: '/assets/aistudio/image_3e48f582.png',
    estado: 'Autorizada',
    revisionLogistica: {
      validacionesDireccion: [
        {
          id: 'ev-dir-rmr-001',
          autoridad: 'RMR',
          usuarioRegistra: 'Enrique Juárez Mora',
          usuarioDecision: 'Ricardo Mújica Rosales',
          resultado: 'Validada',
          fechaHora: '2026-11-11 15:56:53',
          tipoEvidencia: 'Correo Electrónico Institucional',
          referenciaDocumento: 'rmujica@fundacioncarlosslim.org',
          observaciones: 'Autorizado visto bueno por el Director Ejecutivo Ricardo Mújica Rosales.',
          imagenEvidenciaUrl: '/assets/aistudio/image_3e48f582.png',
        },
      ],
      resultadoDireccionGeneral: 'Validada',
      tieneAprobacionDireccion: true,
      resultadoGeneralDisponibilidad: 'Total',
      itemsDictamen: [
        {
          itemId: 'item-bas-001',
          productoId: 'SIIL-P0007-0001',
          productoCodigo: 'SIIL-P0007-0001',
          idCvp: 'SIIL-P0007',
          productoNombre: 'Báscula digital | Módulo',
          cantidadSolicitada: 1,
          cantidadDisponibleTotal: 5,
          cantidadAutorizada: 1,
          cantidadNoAutorizada: 0,
          bodegaOrigenPropuesta: 'Bodega 1',
        },
      ],
      distribucionesDictamen: [
        {
          distribucionId: 'dist-bas-001',
          itemId: 'item-bas-001',
          unidadSaludDestino: 'Satelite',
          cluesIdentificador: 'CDMXIMSS0098',
          cantidadSolicitada: 1,
          cantidadAutorizada: 1,
        },
      ],
    },
    dictamenLogistico: {
      validacionesDireccion: [
        {
          id: 'ev-dir-rmr-001',
          autoridad: 'RMR',
          usuarioRegistra: 'Enrique Juárez Mora',
          resultado: 'Validada',
          fechaHora: '2026-11-11 15:56:53',
          tipoEvidencia: 'Correo Electrónico Institucional',
          referenciaDocumento: 'rmujica@fundacioncarlosslim.org',
          observaciones: 'Autorizado visto bueno por el Director Ejecutivo Ricardo Mújica Rosales.',
          evidenciaUrl: '/assets/aistudio/image_3e48f582.png',
        },
      ],
      resultadoDireccionGeneral: 'Validada',
      tieneAprobacionDireccion: true,
      resultadoGeneralDisponibilidad: 'Total',
      itemsDictamen: [
        {
          itemId: 'item-bas-001',
          productoId: 'SIIL-P0007-0001',
          productoCodigo: 'SIIL-P0007-0001',
          idCvp: 'SIIL-P0007',
          productoNombre: 'Báscula digital | Módulo',
          cantidadSolicitada: 1,
          cantidadDisponibleTotal: 5,
          cantidadAutorizada: 1,
          cantidadNoAutorizada: 0,
          bodegaOrigenPropuesta: 'Bodega 1',
        },
      ],
    },
    historial: [
      {
        id: 'hist-bas-001',
        fechaHora: '2026-11-11 15:00',
        usuario: 'Enrique Juárez Mora',
        accion: 'Registro y envío de solicitud de reposición',
        estadoAnterior: 'Borrador',
        estadoNuevo: 'Pendiente de validación',
        observaciones: 'Solicitud ingresada por Enrique Juárez Mora.',
      },
      {
        id: 'hist-bas-002',
        fechaHora: '2026-11-11 15:56:53',
        usuario: 'Enrique Juárez Mora',
        accion: 'Registro de visto bueno de Dirección (RMR)',
        estadoAnterior: 'Pendiente de validación',
        estadoNuevo: 'Autorizada',
        observaciones: 'Visto bueno RMR otorgado por Ricardo Mújica Rosales.',
      },
    ],
  },
  {
    id: 'sol-002',
    folio: 'SOL-CHP-IMSS-02/11/2026',
    fechaSolicitud: '2026-11-02 10:15',
    tipoSolicitud: 'Resurtimiento',
    prioridad: 'Urgente',
    alianza: 'Fundación Carlos Slim - Cardio',
    institucion: 'IMSS',
    entidadFederativa: 'Chiapas',
    unidadSalud: 'Hospital Regional Tuxtla Gutiérrez',
    motivoJustificacion: 'Equipamiento urgente de baumanómetros digitales para unidad coronaria y consulta externa.',
    tipoEntregaLogistica: 'Directa a Unidad de Salud',
    puntoEntrega: 'Unidad de Cuidados Intensivos',
    responsableOperativoGeneral: 'Dr. Alejandro Morales',
    entidadRecepcion: 'Chiapas',
    responsableDestinatario: 'Dr. Alejandro Morales',
    cargoDestinatario: 'Jefe de Cardiología',
    telefonoDestinatario: '961 614 2000',
    emailDestinatario: 'amorales@imss.gob.mx',
    domicilioEntrega: 'Av. Las Palmas s/n, Tuxtla Gutiérrez, Chiapas',
    municipioAlcaldia: 'Tuxtla Gutiérrez',
    codigoPostal: '29040',
    entidadFederativaEntrega: 'Chiapas',
    items: [
      {
        id: 'item-201',
        productoId: 'SIIL-P0006-0001',
        idCvp: 'SIIL-P0006',
        productoCodigo: 'SIIL-P0006-0001',
        productoNombre: 'Baumanómetro digital',
        tipo: 'Equipo',
        categoria: 'Equipamiento Médico',
        subcategoria: 'Equipo médico',
        presentacion: 'Individual',
        cantidadSolicitada: 5,
      },
    ],
    distribuciones: [],
    solicitanteNombre: 'Lic. Claudia Salazar',
    solicitanteCargo: 'Gestora Logística',
    solicitanteFecha: '2026-11-02',
    usuarioCaptura: 'csalazar@carlosslim.org',
    estado: 'Autorizada',
    dictamenLogistico: {
      validacionesDireccion: [
        {
          id: 'ev-002',
          autoridad: 'RMR',
          usuarioRegistra: 'RMR - Dirección Ejecutiva',
          resultado: 'Validada',
          fechaHora: '2026-11-02 12:00',
          tipoEvidencia: 'Dictamen Formal RMR',
          referenciaDocumento: 'VOBO-RMR-2026-042',
          observaciones: 'Autorización operativa RMR para equipamiento de cardiología.',
          evidenciaUrl: '/assets/aistudio/image_ae42ee6d.png',
        },
      ],
      resultadoDireccionGeneral: 'Validada',
      tieneAprobacionDireccion: true,
      resultadoGeneralDisponibilidad: 'Total',
      itemsDictamen: [
        {
          itemId: 'item-201',
          productoId: 'SIIL-P0006-0001',
          productoCodigo: 'SIIL-P0006-0001',
          idCvp: 'SIIL-P0006',
          productoNombre: 'Baumanómetro digital',
          cantidadSolicitada: 5,
          cantidadDisponibleTotal: 25,
          cantidadAutorizada: 5,
          cantidadNoAutorizada: 0,
          bodegaOrigenPropuesta: 'Bodega 1',
        },
      ],
    },
    historial: [],
  },
  {
    id: 'sol-003',
    folio: 'SOL-VER-SSA-03/11/2026',
    fechaSolicitud: '2026-11-03 11:45',
    tipoSolicitud: 'Otro',
    prioridad: 'Normal',
    alianza: 'Fundación Carlos Slim - MIDO',
    institucion: 'Secretaría de Salud',
    entidadFederativa: 'Veracruz',
    unidadSalud: 'Jurisdicción Sanitaria No. 8',
    motivoJustificacion: 'Suministro de tiras reactivas de glucosa para jornadas de detección de diabetes MIDO en la región de Veracruz.',
    tipoEntregaLogistica: 'Concentrada en Entidad',
    puntoEntrega: 'Almacén Jurisdiccional de Insumos',
    responsableOperativoGeneral: 'Dr. Roberto Ramos',
    entidadRecepcion: 'Veracruz',
    responsableDestinatario: 'Dr. Roberto Ramos',
    cargoDestinatario: 'Jefe de Jurisdicción Sanitaria',
    telefonoDestinatario: '229 932 1000',
    emailDestinatario: 'rramos@ssver.gob.mx',
    domicilioEntrega: 'Av. Juan de Dios Peza 120, Veracruz, Ver.',
    municipioAlcaldia: 'Veracruz',
    codigoPostal: '91700',
    entidadFederativaEntrega: 'Veracruz',
    items: [
      {
        id: 'item-301',
        productoId: 'SIIL-P0015-0001',
        idCvp: 'SIIL-P0015',
        productoCodigo: 'SIIL-P0015-0001',
        productoNombre: 'Tiras reactivas de glucosa',
        tipo: 'Insumo',
        categoria: 'Insumos y Reactivos',
        subcategoria: 'Consumible diagnóstico',
        presentacion: 'Caja con 50',
        cantidadSolicitada: 100,
      },
    ],
    distribuciones: [],
    solicitanteNombre: 'Dr. Roberto Ramos',
    solicitanteCargo: 'Coordinador Jurisdiccional MIDO',
    solicitanteFecha: '2026-11-03',
    usuarioCaptura: 'rramos@ssver.gob.mx',
    estado: 'Autorizada',
    dictamenLogistico: {
      validacionesDireccion: [
        {
          id: 'ev-003',
          autoridad: 'HGR',
          usuarioRegistra: 'HGR - Dirección Institucional',
          resultado: 'Validada',
          fechaHora: '2026-11-03 14:30',
          tipoEvidencia: 'Acta de Validación HGR',
          referenciaDocumento: 'VOBO-HGR-2026-105',
          observaciones: 'Aprobación otorgada por HGR para dotación de reactivos de glucosa.',
          evidenciaUrl: '/assets/aistudio/image_ae42ee6d.png',
        },
      ],
      resultadoDireccionGeneral: 'Validada',
      tieneAprobacionDireccion: true,
      resultadoGeneralDisponibilidad: 'Total',
      itemsDictamen: [
        {
          itemId: 'item-301',
          productoId: 'SIIL-P0015-0001',
          productoCodigo: 'SIIL-P0015-0001',
          idCvp: 'SIIL-P0015',
          productoNombre: 'Tiras reactivas de glucosa',
          cantidadSolicitada: 100,
          cantidadDisponibleTotal: 500,
          cantidadAutorizada: 100,
          cantidadNoAutorizada: 0,
          bodegaOrigenPropuesta: 'Bodega 2',
        },
      ],
    },
    historial: [],
  },
];

export function obtenerSolicitudes(): Solicitud[] {
  return [...MOCK_SOLICITUDES];
}

export function obtenerSolicitudPorId(id: string): Solicitud | undefined {
  return MOCK_SOLICITUDES.find((s) => s.id === id);
}

export function crearSolicitud(solicitudData: Partial<Solicitud>, enviar: boolean = false): Solicitud {
  const folioGenerado = generarFolioSolicitud(solicitudData.entidadFederativa, solicitudData.institucion, solicitudData.fechaSolicitud);
  const nuevaSolicitud: Solicitud = {
    id: `sol-${Date.now()}`,
    folio: folioGenerado,
    fechaSolicitud: solicitudData.fechaSolicitud || new Date().toISOString().split('T')[0],
    tipoSolicitud: solicitudData.tipoSolicitud || 'Primera entrega',
    prioridad: solicitudData.prioridad || 'Normal',
    alianza: solicitudData.alianza || 'Fundación Carlos Slim - Salud',
    institucion: solicitudData.institucion || 'IMSS BIENESTAR',
    entidadFederativa: solicitudData.entidadFederativa || 'Ciudad de México',
    unidadSalud: solicitudData.unidadSalud || '',
    consecutivoInterno: solicitudData.consecutivoInterno || '',
    motivoJustificacion: solicitudData.motivoJustificacion || '',
    tipoEntregaLogistica: solicitudData.tipoEntregaLogistica || 'Directa a Unidad de Salud',
    puntoEntrega: solicitudData.puntoEntrega || '',
    responsableOperativoGeneral: solicitudData.responsableOperativoGeneral || '',
    entidadRecepcion: solicitudData.entidadRecepcion || 'Ciudad de México',
    referenciaPunto: solicitudData.referenciaPunto || '',
    responsableDestinatario: solicitudData.responsableDestinatario || '',
    cargoDestinatario: solicitudData.cargoDestinatario || '',
    telefonoDestinatario: solicitudData.telefonoDestinatario || '',
    emailDestinatario: solicitudData.emailDestinatario || '',
    domicilioEntrega: solicitudData.domicilioEntrega || '',
    municipioAlcaldia: solicitudData.municipioAlcaldia || '',
    codigoPostal: solicitudData.codigoPostal || '',
    entidadFederativaEntrega: solicitudData.entidadFederativaEntrega || 'Ciudad de México',
    referenciasIndicaciones: solicitudData.referenciasIndicaciones || '',
    items: solicitudData.items || [],
    distribuciones: solicitudData.distribuciones || [],
    solicitanteNombre: solicitudData.solicitanteNombre || '',
    solicitanteCargo: solicitudData.solicitanteCargo || '',
    solicitanteFecha: solicitudData.solicitanteFecha || new Date().toISOString().split('T')[0],
    usuarioCaptura: solicitudData.usuarioCaptura || 'sistema@carlosslim.org',
    estado: enviar ? 'En revisión' : 'Borrador',
    historial: [
      {
        id: `hist-${Date.now()}`,
        fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 16),
        usuario: solicitudData.solicitanteNombre || 'Usuario',
        accion: enviar ? 'Registro y envío de solicitud' : 'Registro de borrador de solicitud',
        estadoAnterior: 'Borrador',
        estadoNuevo: enviar ? 'En revisión' : 'Borrador',
        motivoCambio: 'Creación de solicitud',
        observaciones: `Solicitud registrada con folio ${folioGenerado}`,
      },
    ],
  };

  MOCK_SOLICITUDES.unshift(nuevaSolicitud);

  // Disparar notificación automática al Administrador de Inventarios (Víctor Belmont Morales)
  if (enviar || nuevaSolicitud.estado === 'Pendiente de validación' || nuevaSolicitud.estado === 'En revisión') {
    const totalItems = (nuevaSolicitud.items || []).length;
    const totalUnidades = (nuevaSolicitud.items || []).reduce((acc, c) => acc + c.cantidadSolicitada, 0);
    NotificationService.notificarAdministradorInventario({
      folio: folioGenerado,
      solicitanteNombre: nuevaSolicitud.solicitanteNombre || 'Solicitante Salud Inteligente',
      solicitanteEmail: nuevaSolicitud.solicitanteEmail,
      institucion: nuevaSolicitud.institucion,
      entidadFederativa: nuevaSolicitud.entidadFederativa,
      totalItems,
      totalUnidades,
    });
  }

  return nuevaSolicitud;
}

export function actualizarSolicitud(id: string, updates: Partial<Solicitud>, enviar: boolean = false): Solicitud {
  const index = MOCK_SOLICITUDES.findIndex((s) => s.id === id);
  if (index === -1) throw new Error('Solicitud no encontrada');

  const actual = MOCK_SOLICITUDES[index];
  const estadoNuevo = enviar ? 'En revisión' : actual.estado;
  const actualizada: Solicitud = {
    ...actual,
    ...updates,
    estado: estadoNuevo,
  };
  MOCK_SOLICITUDES[index] = actualizada;

  // Notificar si pasa de Borrador a Validación
  if (enviar || (actual.estado === 'Borrador' && (estadoNuevo === 'Pendiente de validación' || estadoNuevo === 'En revisión'))) {
    const totalItems = (actualizada.items || []).length;
    const totalUnidades = (actualizada.items || []).reduce((acc, c) => acc + c.cantidadSolicitada, 0);
    NotificationService.notificarAdministradorInventario({
      folio: actualizada.folio,
      solicitanteNombre: actualizada.solicitanteNombre || 'Solicitante Salud Inteligente',
      solicitanteEmail: actualizada.solicitanteEmail,
      institucion: actualizada.institucion,
      entidadFederativa: actualizada.entidadFederativa,
      totalItems,
      totalUnidades,
    });
  }

  return actualizada;
}

export function registrarDictamenDireccion(
  solicitudId: string,
  evidencia: {
    autoridad: AutoridadValidacion;
    usuarioRegistra: string;
    resultado: 'Validada' | 'No validada';
    observaciones?: string;
    evidenciaUrl?: string;
  }
): Solicitud {
  const index = MOCK_SOLICITUDES.findIndex((s) => s.id === solicitudId);
  if (index === -1) throw new Error('Solicitud no encontrada');

  const solicitud = MOCK_SOLICITUDES[index];

  const nuevaEvidencia: EvidenciaDireccion = {
    id: `ev-${Date.now()}`,
    autoridad: evidencia.autoridad,
    usuarioRegistra: evidencia.usuarioRegistra,
    resultado: evidencia.resultado,
    fechaHora: new Date().toISOString().replace('T', ' ').slice(0, 16),
    tipoEvidencia: 'Dictamen de Dirección (RTC / RMR / HGR)',
    referenciaDocumento: `VOBO-${evidencia.autoridad}-${Date.now().toString().slice(-4)}`,
    observaciones: evidencia.observaciones,
    evidenciaUrl: evidencia.evidenciaUrl || '/assets/aistudio/image_ae42ee6d.png',
  };

  const dictamenActual = solicitud.dictamenLogistico || {
    validacionesDireccion: [],
    resultadoDireccionGeneral: 'Pendiente',
    tieneAprobacionDireccion: false,
  };

  const nuevasValidaciones = [...(dictamenActual.validacionesDireccion || []), nuevaEvidencia];

  // Any of the 3 directors (RTC, RMR, HGR) with Validada status grants approval
  const tieneVistoBuenoCualquiera = nuevasValidaciones.some((v) => v.resultado === 'Validada');

  const nuevoEstado = tieneVistoBuenoCualquiera ? 'Autorizada' : 'Rechazada';

  const dictamenActualizado = {
    ...dictamenActual,
    validacionesDireccion: nuevasValidaciones,
    resultadoDireccionGeneral: tieneVistoBuenoCualquiera ? ('Validada' as const) : ('No validada' as const),
    tieneAprobacionDireccion: tieneVistoBuenoCualquiera,
    itemsDictamen: solicitud.items.map((it) => ({
      itemId: it.id,
      productoId: it.productoId,
      productoCodigo: it.productoCodigo,
      idCvp: it.idCvp,
      productoNombre: it.productoNombre,
      cantidadSolicitada: it.cantidadSolicitada,
      cantidadDisponibleTotal: 50,
      cantidadAutorizada: tieneVistoBuenoCualquiera ? it.cantidadSolicitada : 0,
      cantidadNoAutorizada: tieneVistoBuenoCualquiera ? 0 : it.cantidadSolicitada,
      bodegaOrigenPropuesta: 'Bodega Central Toluca',
    })),
  };

  const solicitudActualizada: Solicitud = {
    ...solicitud,
    estado: nuevoEstado,
    dictamenLogistico: dictamenActualizado,
  };

  MOCK_SOLICITUDES[index] = solicitudActualizada;

  // Notificar al solicitante el dictamen emitido por Víctor Belmont Morales
  NotificationService.notificarDictamenSolicitud({
    folio: solicitudActualizada.folio,
    estadoNuevo: nuevoEstado,
    solicitanteNombre: solicitudActualizada.solicitanteNombre,
    solicitanteEmail: solicitudActualizada.solicitanteEmail,
    validadorNombre: 'Víctor Belmont Morales',
    observaciones: evidencia.observaciones,
  });

  return solicitudActualizada;
}

