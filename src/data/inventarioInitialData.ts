/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExistenciaInventario, MovimientoInventario, SolicitudBajaInventario } from '../types/inventario';

/**
 * CONFIGURACIÓN INSTITUCIONAL DE UBICACIONES EN BODEGA HOMOLOGADAS:
 * 1. Bodega 1
 * 2. Bodega 2
 * 3. Bodega 3
 * 4. Bodega 4
 */
export const UBICACIONES_BODEGA_PERMITIDAS = [
  'Bodega 1',
  'Bodega 2',
  'Bodega 3',
  'Bodega 4',
] as const;

export type TipoUbicacionBodega = (typeof UBICACIONES_BODEGA_PERMITIDAS)[number];

// Backward-compatibility alias
export const UBICACIONES_MAESTRAS = UBICACIONES_BODEGA_PERMITIDAS;
export type UbicacionMaestra = TipoUbicacionBodega;

/**
 * Mapeo de normalización para mantener compatibilidad con registros históricos y archivos previos:
 * - "Logística principal" y "Ubicación en Bodega de Logística Principal" → "Bodega 1"
 * - "Logística local" y "Bodega de Logística Local" → "Bodega 2"
 * - "FCS", "Logística FCS" y "Bodega de FCS" → "Bodega 3"
 * - "Logística Proveedor" y "Bodega de Proveedor" → "Bodega 4"
 */
export const normalizarNombreBodega = (nombre: string): string => {
  const n = (nombre || '').trim();
  if (!n) return 'Bodega 1';

  if (n === 'Bodega 1' || n === 'Bodega 2' || n === 'Bodega 3' || n === 'Bodega 4') {
    return n;
  }

  const low = n.toLowerCase();
  if (low === 'bodega 1' || low.includes('bodega 1')) return 'Bodega 1';
  if (low === 'bodega 2' || low.includes('bodega 2')) return 'Bodega 2';
  if (low === 'bodega 3' || low.includes('bodega 3')) return 'Bodega 3';
  if (low === 'bodega 4' || low.includes('bodega 4')) return 'Bodega 4';

  if (low.includes('logística principal') || low.includes('principal')) {
    return 'Bodega 1';
  }
  if (low.includes('logística local') || low.includes('local')) {
    return 'Bodega 2';
  }
  if (low === 'fcs' || low.includes('logística fcs') || low.includes('bodega de fcs') || low.includes('fcs')) {
    return 'Bodega 3';
  }
  if (low.includes('logística proveedor') || low.includes('proveedor')) {
    return 'Bodega 4';
  }

  return n;
};

/**
 * Catálogo de tipos de presentación / empaque para insumos
 */
export const TIPOS_PRESENTACION_INSUMO = [
  'Caja',
  'Pieza individual',
  'Frasco',
  'Paquete',
  'Galón',
  'Ampolleta',
  'Blíster',
  'Kit / Estuche',
  'Rollo / Bobina',
  'Contenedor / Bidón',
] as const;

/**
 * Catálogo de estados de etiquetado
 */
export const ESTADOS_ETIQUETADO_INSUMO = [
  'Etiquetado institucional FCS normativo',
  'Marbete original de fábrica legible',
  'Sello de inviolabilidad / garantía intacto',
  'Código de barras y lote verificado en empaque',
  'Empaque primario sin leyendas especiales',
] as const;

/**
 * Catálogo institucional de tipos de garantía para equipos
 */
export const TIPOS_GARANTIA_EQUIPO = [
  'Garantía estándar del fabricante',
  'Garantía extendida institucional',
  'Póliza de soporte y mantenimiento',
  'Garantía directa con proveedor',
  'Garantía en sitio (On-site)',
  'Garantía con reemplazo inmediato',
] as const;

/**
 * Registros muestra de existencias iniciales basados en el Catálogo Maestro de Fundación Carlos Slim.
 * Incluye activos (laptops, baumanómetros) e insumos (lancetas, tiras reactivas, suplementos nutricionales).
 */
export const INITIAL_EXISTENCIAS: ExistenciaInventario[] = [
  {
    id: 'INV-0001',
    productoId: 'SIIL-P0012-0001',
    productoCodigo: 'SIIL-P0012',
    productoNombre: 'Mochila MIDO',
    categoria: 'Equipamiento y Sistemas MIDO',
    subcategoria: 'Contenedor / estructura',
    marca: 'MIDO',
    modelo: 'Estructura Modular',
    tipoProducto: 'Activo',
    tipoControl: 'Control Unitario / Físico',
    unidadMedida: 'Mochila',
    presentacion: 'Individual completa',
    almacen: 'Bodega 3',
    ubicacion: 'Bodega sotano 6',
    tipoBodega: 'Bodega 3',
    existenciaDisponible: 1,
    stockMinimo: 1,
    estado: 'Disponible',
    proveedorNombre: 'Fundación Carlos Slim',
    fechaIngreso: '2026-02-15',
    ultimaActualizacion: '2026-11-10',
    lotes: [],
    unidadesActivo: [
      { id: 'SIIL-ACT-0002', numeroSerie: 'SIIL-P0012-0001', responsableAsignado: 'Enrique Juárez Mora', estado: 'Disponible', ubicacion: 'Bodega sotano 6' },
    ],
    responsableGeneral: 'Enrique Juárez Mora',
  },
  {
    id: 'INV-0002',
    productoId: 'SIIL-P0009-0001',
    productoCodigo: 'SIIL-P0009',
    productoNombre: 'Glucómetro',
    categoria: 'Equipamiento Médico',
    subcategoria: 'Equipo médico',
    marca: 'FreeStyle',
    modelo: 'Optium Neo',
    tipoProducto: 'Activo',
    tipoControl: 'Control Unitario / Físico',
    unidadMedida: 'Caja',
    presentacion: 'Equipo individual',
    almacen: 'Bodega 2',
    ubicacion: 'Bodega 1',
    tipoBodega: 'Bodega 2',
    existenciaDisponible: 1,
    stockMinimo: 1,
    estado: 'Disponible',
    proveedorNombre: 'Abbott Laboratories México',
    fechaIngreso: '2026-02-10',
    ultimaActualizacion: '2026-11-10',
    numeroFactura: 'FAC-2026-08491',
    facturaCompra: {
      id: 'ATT-FAC-001',
      nombre: 'Factura_Abbott_FAC-2026-08491.pdf',
      fechaSubida: '2026-02-10',
      tamano: 245000,
    },
    lotes: [],
    unidadesActivo: [
      { id: 'SIIL-ACT-0001', numeroSerie: '129E0102318323', responsableAsignado: 'Enrique Juárez Mora', estado: 'Disponible', ubicacion: 'Bodega 1', numeroFactura: 'FAC-2026-08491' },
    ],
    responsableGeneral: 'Enrique Juárez Mora',
  },
  {
    id: 'INV-0003',
    productoId: 'SIIL-P0004-0001',
    productoCodigo: 'SIIL-P0004-0001',
    productoNombre: 'Laptop Dell Pro 14"',
    categoria: 'Tecnología y Cómputo',
    subcategoria: 'Equipo de cómputo',
    marca: 'Dell',
    modelo: 'Pro 14"',
    tipoProducto: 'Activo',
    tipoControl: 'Control Unitario / Físico',
    unidadMedida: 'Caja',
    presentacion: 'Individual',
    almacen: 'Bodega 1',
    ubicacion: 'RACK-A01-N2',
    tipoBodega: 'Bodega 1',
    existenciaDisponible: 12,
    stockMinimo: 3,
    estado: 'Disponible',
    proveedorNombre: 'HP México Directo',
    fechaIngreso: '2026-02-10',
    ultimaActualizacion: '2026-11-08',
    numeroFactura: 'FAC-2026-98124',
    facturaCompra: {
      id: 'ATT-FAC-002',
      nombre: 'Factura_HP_FAC-2026-98124.pdf',
      fechaSubida: '2026-02-10',
      tamano: 512000,
    },
    lotes: [],
    unidadesActivo: Array.from({ length: 12 }, (_, i) => ({
      id: `SIIL-ACT-00${i + 3}`,
      numeroSerie: `HP-PRO-2026-${String(i + 1).padStart(3, '0')}`,
      responsableAsignado: 'Coordinación SIIL',
      estado: 'Disponible',
      ubicacion: 'RACK-A01-N2',
    })),
    responsableGeneral: 'Coordinación SIIL',
  },
  {
    id: 'INV-0004',
    productoId: 'SIIL-P0006-0001',
    productoCodigo: 'SIIL-P0006-0001',
    productoNombre: 'Baumanómetro digital',
    categoria: 'Equipamiento Médico',
    subcategoria: 'Equipo médico',
    marca: 'VitalCare',
    modelo: 'YE620B',
    tipoProducto: 'Activo',
    tipoControl: 'Control Unitario / Físico',
    unidadMedida: 'Equipo',
    presentacion: 'Individual',
    almacen: 'Bodega 1',
    ubicacion: 'ESTANTE-B03',
    tipoBodega: 'Bodega 1',
    existenciaDisponible: 25,
    stockMinimo: 5,
    estado: 'Disponible',
    proveedorNombre: 'Medical Devices FCS',
    fechaIngreso: '2026-01-20',
    ultimaActualizacion: '2026-11-05',
    lotes: [],
    unidadesActivo: Array.from({ length: 25 }, (_, i) => ({
      id: `SIIL-ACT-01${String(i + 1).padStart(2, '0')}`,
      numeroSerie: `VC-YE620B-2026-${String(i + 1).padStart(3, '0')}`,
      responsableAsignado: 'Coordinación SIIL',
      estado: 'Disponible',
      ubicacion: 'ESTANTE-B03',
    })),
    responsableGeneral: 'Coordinación SIIL',
  },
  {
    id: 'INV-0005',
    productoId: 'SIIL-P0015-0001',
    productoCodigo: 'SIIL-P0015-0001',
    productoNombre: 'Tiras reactivas de glucosa',
    categoria: 'Insumos y Reactivos',
    subcategoria: 'Consumible diagnóstico',
    marca: 'FreeStyle',
    modelo: 'Optium',
    tipoProducto: 'Insumo',
    tipoControl: 'Lote y Caducidad',
    unidadMedida: 'Caja',
    presentacion: 'Caja con 50',
    almacen: 'Bodega 2',
    ubicacion: 'SECCIÓN-INSUMOS-C02',
    tipoBodega: 'Bodega 2',
    existenciaDisponible: 500,
    stockMinimo: 100,
    estado: 'Disponible',
    proveedorNombre: 'Abbott Laboratories México',
    fechaIngreso: '2026-03-05',
    ultimaActualizacion: '2026-11-07',
    unidadesActivo: [],
    lotes: [
      { lote: 'LOTE-TRG-2026A', fechaCaducidad: '2027-09-20', cantidad: 300 },
      { lote: 'LOTE-TRG-2026B', fechaCaducidad: '2027-12-10', cantidad: 200 },
    ],
    responsableGeneral: 'Coordinación SIIL',
  },
  {
    id: 'INV-0006',
    productoId: 'SIIL-P0007-0001',
    productoCodigo: 'SIIL-P0007-0001',
    idCvp: 'SIIL-P0007',
    productoNombre: 'Báscula digital | Módulo',
    categoria: 'Equipamiento y Sistemas MIDO',
    subcategoria: 'Módulo MIDO',
    marca: 'SECA',
    modelo: '803',
    tipoProducto: 'Activo',
    tipoControl: 'Control Unitario / Físico',
    unidadMedida: 'Báscula',
    presentacion: 'Individual',
    almacen: 'Bodega 1',
    ubicacion: 'Estante 1',
    tipoBodega: 'Bodega 1',
    existenciaDisponible: 5,
    stockMinimo: 1,
    estado: 'Disponible',
    proveedorNombre: 'Fundación Carlos Slim',
    tipoProcedencia: 'Bodega FCS',
    detalleProcedencia: '1200113',
    fechaIngreso: '2026-11-10',
    ultimaActualizacion: '2026-11-11',
    numeroFactura: 'Ejemplo de factura SECA.jpg',
    facturaCompra: {
      id: 'ATT-FAC-006',
      nombre: 'Ejemplo de factura SECA.jpg',
      fechaSubida: '2026-11-10',
      tamano: 1719000,
      url: '/assets/aistudio/image_703c4574.png',
    },
    acuseDocumento: {
      id: 'ATT-ACU-006',
      nombre: 'Acuse de entrega SECA.jpg',
      fechaSubida: '2026-11-10',
      tamano: 1667000,
      url: '/assets/aistudio/image_703c4574.png',
    },
    evidenciaImagen: '/assets/aistudio/image_703c4574.png',
    imagenUrl: '/assets/aistudio/image_703c4574.png',
    lotes: [],
    unidadesActivo: Array.from({ length: 5 }, (_, i) => ({
      id: `SIIL-ACT-BAS-00${i + 1}`,
      numeroSerie: `SECA-803-2026-${String(i + 1).padStart(3, '0')}`,
      responsableAsignado: 'Víctor Belmont Morales',
      estado: 'Disponible',
      ubicacion: 'Estante 1',
      numeroFactura: 'Ejemplo de factura SECA.jpg',
    })),
    responsableGeneral: 'Víctor Belmont Morales',
  },
  {
    id: 'INV-0007',
    productoId: 'SIIL-P0008-0001',
    productoCodigo: 'SIIL-P0008-0001',
    productoNombre: 'Oxímetro de Pulso Digital Contec CMS50D',
    categoria: 'Equipamiento Médico',
    subcategoria: 'Monitoreo y Diagnóstico',
    marca: 'Contec',
    modelo: 'CMS50D',
    tipoProducto: 'Equipo',
    tipoControl: 'Control Unitario / Físico',
    unidadMedida: 'Pieza',
    presentacion: 'Individual',
    almacen: 'Bodega 3',
    ubicacion: 'Área de Taller y Mantenimiento Biomédico',
    tipoBodega: 'Bodega 3',
    existenciaDisponible: 0,
    stockMinimo: 2,
    estado: 'En mantenimiento',
    proveedorNombre: 'Medical Devices FCS',
    tipoProcedencia: 'Retorno de Hospital Civil de Guadalajara',
    detalleProcedencia: 'Reingreso por Mantenimiento / Falla técnica recurrente',
    fechaIngreso: '2026-11-11',
    ultimaActualizacion: '2026-11-12',
    unidadesActivo: [
      {
        id: 'SIIL-ACT-OX-991',
        numeroSerie: 'CONTEC-CMS50D-01',
        responsableAsignado: 'Ing. Carlos Mendoza',
        estado: 'En mantenimiento',
        ubicacion: 'Taller Biomédico - Banco 2',
        tipoProcedencia: 'Retorno de unidad de salud',
        detalleProcedencia: 'Reingreso por Mantenimiento / Falla sensor SpO2',
      },
    ],
    lotes: [],
    responsableGeneral: 'Ing. Enrique Juárez Mora',
  },
];

export const INITIAL_MOVIMIENTOS: MovimientoInventario[] = [
  {
    id: 'MOV-0001',
    fechaHora: '2026-02-10 09:30:00',
    tipoMovimiento: 'Ingreso inicial por compra',
    productoCodigo: 'SIIL-P0004-0001',
    productoNombre: 'Laptop HP Pro 14"',
    cantidad: 12,
    origen: 'Proveedor HP México',
    destino: 'Bodega 1 (RACK-A01-N2)',
    usuario: 'Enrique Juárez Mora (Almacén Central)',
    folioReferencia: 'ING-2026-001',
    observaciones: 'Ingreso de lote de 12 laptops institucionales con series verificadas.',
  },
  {
    id: 'MOV-0002',
    fechaHora: '2026-01-20 11:15:00',
    tipoMovimiento: 'Ingreso inicial por compra',
    productoCodigo: 'SIIL-P0006-0001',
    productoNombre: 'Baumanómetro digital',
    cantidad: 25,
    origen: 'Medical Devices FCS',
    destino: 'Bodega 1 (ESTANTE-B03)',
    usuario: 'Enrique Juárez Mora (Almacén Central)',
    folioReferencia: 'ING-2026-002',
    observaciones: 'Recepción de 25 baumanómetros digitales de brazo.',
  },
  {
    id: 'MOV-0003',
    fechaHora: '2026-03-01 14:00:00',
    tipoMovimiento: 'Ingreso inicial por compra',
    productoCodigo: 'SIIL-P0014-0001',
    productoNombre: 'Lancetas',
    cantidad: 350,
    origen: 'Abbott Laboratories México',
    destino: 'Bodega 2 (SECCIÓN-INSUMOS-C01)',
    usuario: 'Enrique Juárez Mora (Almacén Central)',
    folioReferencia: 'ING-2026-003',
    observaciones: 'Ingreso de 350 cajas de lancetas 28G con caducidades 2027.',
  },
  {
    id: 'MOV-0004',
    fechaHora: '2026-03-05 10:45:00',
    tipoMovimiento: 'Ingreso inicial por compra',
    productoCodigo: 'SIIL-P0015-0001',
    productoNombre: 'Tiras reactivas de glucosa',
    cantidad: 500,
    origen: 'Abbott Laboratories México',
    destino: 'Bodega 2 (SECCIÓN-INSUMOS-C02)',
    usuario: 'Enrique Juárez Mora (Almacén Central)',
    folioReferencia: 'ING-2026-004',
    observaciones: 'Ingreso de 500 cajas de tiras reactivas FreeStyle Optium.',
  },
  {
    id: 'MOV-0005',
    fechaHora: '2026-02-18 16:20:00',
    tipoMovimiento: 'Ingreso inicial por compra',
    productoCodigo: 'SIIL-P0036-0001',
    productoNombre: 'Alimento terapéutico listo para consumo (ATLC)',
    cantidad: 180,
    origen: 'Nutrición y Salud Comunitaria FCS',
    destino: 'Bodega 3 (PALLET-NUTRITION-04)',
    usuario: 'Enrique Juárez Mora (Almacén Central)',
    folioReferencia: 'ING-2026-005',
    observaciones: 'Ingreso de 180 bolsas de ATLC para programa de salud infantil.',
  },
];

export const INITIAL_SOLICITUDES_BAJA: SolicitudBajaInventario[] = [
  {
    id: 'BAJA-2026-001',
    folio: 'SOL-BAJA-2026-001',
    folioBaja: 'BAJA-DEF-2026-001',
    existenciaId: 'INV-BAJA-01',
    productoId: 'SIIL-P0007-0001',
    productoNombre: 'Báscula CASE / SECA digital de alta precisión',
    productoCodigo: 'SIIL-P0007-0001',
    marca: 'SECA / CASE',
    modelo: 'Mod. 874 Professional',
    almacen: 'Bodega 3',
    ubicacion: 'Área de Cuarentena y Disposición Final',
    cantidad: 1,
    motivo: 'Deterioro / Daño físico grave e insalvable',
    justificacion: 'Equipo con fatiga estructural en plataforma de pesaje y corrosión avanzada en tarjeta de circuitería tras haber cumplido dos ciclos de operación en distintas unidades médicas.',
    solicitante: 'Ing. Carlos Mendoza (Servicio Técnico Biomédico)',
    fechaSolicitud: '2026-11-05 10:15',
    estado: 'Autorizada',
    seriesAfectadas: ['SECA-CASE-2024-991'],
    idSiilAfectados: ['SIIL-ACT-874-OLD'],
    observacionesResolucion: 'Baja autorizada por el Administrador SIIL tras dictamen técnico de obsolescencia y fatiga material acumulada en dos destinos operativos.',
    fechaResolucion: '2026-11-06 14:20',
    resolutor: 'Ing. Enrique Juárez Mora (Administrador SIIL)',
    historialReingresos: [
      {
        id: 'REING-01',
        unidadSalud: 'Hospital General de Pachuca (Hidalgo)',
        periodoUso: '15 de Enero de 2025 al 30 de Junio de 2025 (5.5 meses)',
        motivoReingreso: 'Mantenimiento / Falla técnica recurrente (Descalibración por uso intensivo)',
        diagnostico: 'Celda de carga con desajuste por sobrepeso. Calibrado y liberado.',
        tecnico: 'Ing. Carlos Mendoza',
      },
      {
        id: 'REING-02',
        unidadSalud: 'UMF 12 Cuauhtémoc (Ciudad de México)',
        periodoUso: '10 de Agosto de 2025 al 28 de Marzo de 2026 (7.5 meses)',
        motivoReingreso: 'Dejó de operar / Inoperatividad total (Falla en display y oxidación interna)',
        diagnostico: 'Daño irreversible en microcontrolador y tarjeta madre por humedad en consultorio.',
        tecnico: 'Lic. Mariana Rivas',
      },
    ],
  },
  {
    id: 'BAJA-2026-002',
    folio: 'SOL-BAJA-2026-002',
    folioBaja: 'BAJA-DEF-2026-002',
    existenciaId: 'INV-BAJA-02',
    productoId: 'SIIL-P0004-0001',
    productoNombre: 'Laptop HP ProBook 14" G8 Core i5',
    productoCodigo: 'SIIL-P0004-0001',
    marca: 'HP',
    modelo: 'ProBook 14 G8',
    almacen: 'Bodega 1',
    ubicacion: 'Área de Soporte Técnico - Rack R9',
    cantidad: 1,
    motivo: 'Dejó de operar / Inoperatividad total (Corto circuito en tarjeta madre)',
    justificacion: 'Equipo dañado por descarga eléctrica en unidad médica de retorno. Reparación antieconómica ya que el costo de la tarjeta madre supera el 80% del valor residual.',
    solicitante: 'Lic. Mariana Rivas (Sistemas y Soporte)',
    fechaSolicitud: '2026-11-08 12:00',
    estado: 'Autorizada',
    seriesAfectadas: ['HP-PRO-2024-551'],
    idSiilAfectados: ['SIIL-ACT-HP-OLD'],
    observacionesResolucion: 'Baja autorizada por daño insalvable por descargas eléctricas.',
    fechaResolucion: '2026-11-09 09:30',
    resolutor: 'Ing. Enrique Juárez Mora (Administrador SIIL)',
    historialReingresos: [
      {
        id: 'REING-HP-01',
        unidadSalud: 'Jurisdicción Sanitaria No. 3 (Oaxaca)',
        periodoUso: '10 de Marzo de 2025 al 02 de Noviembre de 2026 (19.8 meses)',
        motivoReingreso: 'Dejó de operar / Inoperatividad total (No enciende tras tormenta eléctrica)',
        diagnostico: 'Quemadura en circuito de alimentación principal y fuente de poder.',
        tecnico: 'Lic. Mariana Rivas',
      },
    ],
  },
  {
    id: 'BAJA-2026-003',
    folio: 'SOL-BAJA-2026-003',
    folioBaja: 'BAJA-DEF-2026-003',
    existenciaId: 'INV-BAJA-03',
    productoId: 'SIIL-P0006-0001',
    productoNombre: 'Baumanómetro Digital Grado Clínico Yuwell',
    productoCodigo: 'SIIL-P0006-0001',
    marca: 'Yuwell',
    modelo: 'YE620B Clinica',
    almacen: 'Bodega 2',
    ubicacion: 'Laboratorio de Calibración Biomédica',
    cantidad: 1,
    motivo: 'Fin de vida útil programada / Desgaste en sensor de presión',
    justificacion: 'Brazalete con porosidad múltiple y sensor piezoeléctrico fuera de rango operativo con más de 5,000 ciclos de medición.',
    solicitante: 'Ing. Carlos Mendoza (Servicio Técnico Biomédico)',
    fechaSolicitud: '2026-11-10 16:45',
    estado: 'Autorizada',
    seriesAfectadas: ['BAU-YUE-2023-104'],
    idSiilAfectados: ['SIIL-ACT-BAU-OLD'],
    observacionesResolucion: 'Autorizada la baja por cumplimiento de ciclo de vida y fatiga de componentes neumáticos.',
    fechaResolucion: '2026-11-11 11:15',
    resolutor: 'Ing. Enrique Juárez Mora (Administrador SIIL)',
    historialReingresos: [
      {
        id: 'REING-BAU-01',
        unidadSalud: 'Hospital Regional de Alta Especialidad (Chiapas)',
        periodoUso: '05 de Enero de 2024 al 30 de Octubre de 2026 (33.8 meses)',
        motivoReingreso: 'Mantenimiento / Falla de presurización por desgaste en manguera',
        diagnostico: 'Pérdida de elasticidad en conectores y fatiga de sensor electrónico.',
        tecnico: 'Ing. Carlos Mendoza',
      },
    ],
  },
];

// Las ubicaciones maestras institucionales predeterminadas
export const INITIAL_ALMACENES: string[] = [...UBICACIONES_MAESTRAS];

export const INITIAL_EQUIPOS_MANTENIMIENTO: any[] = [
  {
    id: 'MANT-2026-0001',
    existenciaId: 'INV-0006',
    productoId: 'SIIL-P0007-0001',
    productoCodigo: 'SIIL-P0007-0001',
    productoNombre: 'Báscula digital | Módulo (SECA Mod. 874)',
    tipoProducto: 'Equipo',
    numeroSerie: 'SECA-874-CDMX-01',
    idSiil: 'SIIL-ACT-87401',
    origenRetorno: 'IMSS BIENESTAR — Satélite (Ciudad de México)',
    folioEnvioOriginal: 'SOL-CDMX-IMSS-11/11/2026',
    motivoReingreso: 'Mantenimiento / Falla técnica recurrente',
    condicionEquipo: 'Dañado pero reparable (Requiere mantenimiento mayor)',
    diagnosticoInicial: 'Falla intermitente en celda de carga de precisión. Presenta descalibración de lectura al encender.',
    diagnosticoActualizado: 'Celda reemplazada. En proceso de ajuste de ceros y calibración estándar con pesas patrón.',
    almacen: 'Bodega 3',
    ubicacionFisica: 'Taller Biomédico - Estante B1',
    tecnicoAsignado: 'Ing. Carlos Mendoza (Servicio Técnico Biomédico)',
    responsableIngreso: 'Ing. Enrique Juárez Mora (Administrador SIIL)',
    fechaIngreso: '2026-11-10 14:30',
    fechaUltimaActualizacion: '2026-11-11 09:15',
    estatusMantenimiento: 'En reparación',
    historialNotas: [
      {
        id: 'NOTA-001',
        fecha: '2026-11-10 14:30',
        usuario: 'Ing. Enrique Juárez Mora',
        nota: 'Ingreso a bodega de mantenimiento procedente de retornos CDMX.',
        estatusNuevo: 'En diagnóstico',
      },
      {
        id: 'NOTA-002',
        fecha: '2026-11-11 09:15',
        usuario: 'Ing. Carlos Mendoza',
        nota: 'Se detecta sulfatación en terminales de batería y desgaste en celda. Se solicitó refacción.',
        estatusPrevio: 'En diagnóstico',
        estatusNuevo: 'En reparación',
      },
    ],
  },
  {
    id: 'MANT-2026-0002',
    existenciaId: 'INV-0003',
    productoId: 'PROD-001',
    productoCodigo: 'HP-PRO-14-2026',
    productoNombre: 'Laptop HP ProBook 14" G9 Core i5',
    tipoProducto: 'Activo',
    numeroSerie: 'HP-PRO-2026-001',
    idSiil: 'SIIL-ACT-HP001',
    origenRetorno: 'IMSS BIENESTAR — Hosp. Gral. Dr. Aurelio Valdivieso (Oaxaca)',
    folioEnvioOriginal: 'SOL-OAX-IMSS-01/11/2026',
    motivoReingreso: 'Dejó de operar / Inoperatividad total',
    condicionEquipo: 'Dañado pero reparable (Requiere mantenimiento mayor)',
    diagnosticoInicial: 'Falla en centro de carga y batería no retiene carga. Pantalla parpadea por cable flex flojo.',
    diagnosticoActualizado: 'Refacción de flex solicitada a HP México. En espera de recepción de pieza.',
    almacen: 'Bodega 1',
    ubicacionFisica: 'Área de Soporte Técnico - Rack R4',
    tecnicoAsignado: 'Lic. Mariana Rivas (Sistemas y Soporte)',
    responsableIngreso: 'Ing. Enrique Juárez Mora (Administrador SIIL)',
    fechaIngreso: '2026-11-09 11:20',
    fechaUltimaActualizacion: '2026-11-11 16:40',
    estatusMantenimiento: 'En espera de refacciones',
    historialNotas: [
      {
        id: 'NOTA-101',
        fecha: '2026-11-09 11:20',
        usuario: 'Ing. Enrique Juárez Mora',
        nota: 'Reingreso registrado por falla de energía tras devolución de Oaxaca.',
        estatusNuevo: 'En diagnóstico',
      },
      {
        id: 'NOTA-102',
        fecha: '2026-11-11 16:40',
        usuario: 'Lic. Mariana Rivas',
        nota: 'Diagnóstico concluido. Se requiere cambio de batería original y flex de pantalla.',
        estatusPrevio: 'En diagnóstico',
        estatusNuevo: 'En espera de refacciones',
      },
    ],
  },
  {
    id: 'MANT-2026-0003',
    existenciaId: 'INV-0004',
    productoId: 'PROD-002',
    productoCodigo: 'BAU-DIG-VC620',
    productoNombre: 'Baumanómetro Digital Grado Clínico Yuwell',
    tipoProducto: 'Equipo',
    numeroSerie: 'VC-YE620B-2026-001',
    idSiil: 'SIIL-ACT-[#002]',
    origenRetorno: 'IMSS — Hosp. Regional Tuxtla Gutiérrez (Chiapas)',
    folioEnvioOriginal: 'SOL-CHP-IMSS-02/11/2026',
    motivoReingreso: 'Mantenimiento / Falla técnica recurrente',
    condicionEquipo: 'Regular / Requiere calibración o mantenimiento preventivo',
    diagnosticoInicial: 'Brazalete con fuga leve en válvula de sobrepresión. Requiere reemplazo de manguera y calibración.',
    diagnosticoActualizado: 'Manguera reemplazada. Realizando 10 tomas de prueba con manómetro patrón para certificación.',
    almacen: 'Bodega 2',
    ubicacionFisica: 'Laboratorio de Calibración Biomédica',
    tecnicoAsignado: 'Ing. Carlos Mendoza (Servicio Técnico Biomédico)',
    responsableIngreso: 'Ing. Enrique Juárez Mora (Administrador SIIL)',
    fechaIngreso: '2026-11-08 16:00',
    fechaUltimaActualizacion: '2026-11-12 08:30',
    estatusMantenimiento: 'Pruebas técnicas',
    historialNotas: [
      {
        id: 'NOTA-201',
        fecha: '2026-11-08 16:00',
        usuario: 'Ing. Enrique Juárez Mora',
        nota: 'Ingreso para calibración anual preventiva.',
        estatusNuevo: 'En diagnóstico',
      },
      {
        id: 'NOTA-202',
        fecha: '2026-11-12 08:30',
        usuario: 'Ing. Carlos Mendoza',
        nota: 'Se colocó brazalete clínico nuevo. Pruebas de presurización exitosas.',
        estatusPrevio: 'En reparación',
        estatusNuevo: 'Pruebas técnicas',
      },
    ],
  },
  {
    id: 'MANT-2026-0004',
    existenciaId: 'INV-0007',
    productoId: 'SIIL-P0008-0001',
    productoCodigo: 'SIIL-P0008-0001',
    productoNombre: 'Oxímetro de Pulso Digital Contec CMS50D',
    tipoProducto: 'Equipo',
    numeroSerie: 'CONTEC-CMS50D-01',
    idSiil: 'SIIL-ACT-OX-991',
    origenRetorno: 'Hospital Civil de Guadalajara (Jalisco)',
    folioEnvioOriginal: 'SOL-JAL-SS-10/11/2026',
    motivoReingreso: 'Mantenimiento / Falla técnica recurrente',
    condicionEquipo: 'Regular / Requiere calibración o mantenimiento preventivo',
    diagnosticoInicial: 'Pantalla OLED con brillo tenue y error intermitente de lectura de saturación de oxígeno por desgaste en sensor.',
    diagnosticoActualizado: 'Sensor SpO2 sustituido por componente nuevo. Verificando linealidad con simulador de pulso.',
    almacen: 'Bodega 3',
    ubicacionFisica: 'Taller Biomédico - Banco 2',
    tecnicoAsignado: 'Ing. Carlos Mendoza (Servicio Técnico Biomédico)',
    responsableIngreso: 'Ing. Enrique Juárez Mora (Administrador SIIL)',
    fechaIngreso: '2026-11-11 10:00',
    fechaUltimaActualizacion: '2026-11-12 14:20',
    estatusMantenimiento: 'En reparación',
    historialNotas: [
      {
        id: 'NOTA-301',
        fecha: '2026-11-11 10:00',
        usuario: 'Ing. Enrique Juárez Mora',
        nota: 'Reingreso registrado por solicitud de mantenimiento desde Hospital Civil de Guadalajara.',
        estatusNuevo: 'En diagnóstico',
      },
      {
        id: 'NOTA-302',
        fecha: '2026-11-12 14:20',
        usuario: 'Ing. Carlos Mendoza',
        nota: 'Diagnóstico confirmado. Sensor SpO2 cambiado, procediendo a pruebas de calibración.',
        estatusPrevio: 'En diagnóstico',
        estatusNuevo: 'En reparación',
      },
    ],
  },
];
