/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type EstadoOrdenPreparacion =
  | 'Pendiente'
  | 'En preparación'
  | 'Preparada'
  | 'Preparado'
  | 'Preparación con diferencias'
  | 'Empaquetada'
  | 'Revisada'
  | 'Despachada'
  | 'Cancelada';

export type EtapaLineaTiempoEnvio =
  | 'Listo para despacho' // Etapa 1
  | 'Revisado por Logística' // Etapa 2
  | 'En movimiento' // Etapa 3
  | 'Entregado'; // Etapa 4 (Exclusiva de proceso de recepción/entregas)

export type TipoIncidenciaEnvio =
  | 'Producto faltante'
  | 'Cantidad incorrecta'
  | 'Producto dañado'
  | 'Número de serie incorrecto'
  | 'Problemas de empaquetado'
  | 'Diferencias documentales'
  | 'Incidencias de transporte'
  | 'Otra observación logística';

export interface ItemOrdenPreparacion {
  itemId: string;
  productoId: string;
  productoCodigo: string;
  idCvp: string;
  productoNombre: string;
  tipoProducto: 'Equipo' | 'Producto' | 'Insumo' | string;
  tipo?: string;
  cantidadAutorizada: number;
  bodegaOrigen: string; // Las 4 bodegas institucionales
  proveedorNombre?: string;
  cantidadPreparada: number; // Inicia strictly en 0
  cantidadPendiente: number; // Math.max(0, cantidadAutorizada - cantidadPreparada)
  cantidadPendientePreparar?: number;
  numerosSerie?: string[];
  lotesCaducidades?: any[];
  bodegasAsignadas?: any[];
  lote?: string;
  fechaCaducidad?: string;
  responsableSurtido?: string;
  observaciones?: string;
}

export interface ItemContenidoPaquete {
  itemId?: string;
  productoId?: string;
  productoCodigo: string;
  productoNombre: string;
  cantidad: number;
  numerosSerie?: string[];
  lotesCaducidades?: any[];
  lote?: string;
  fechaCaducidad?: string;
}

export interface PaqueteEnvio {
  id: string; // ej. PKG-FCS-2026-0001
  codigoEtiqueta?: string;
  codigoPaquete?: string;
  identificadorPaquete?: string;
  numeroPaquete?: string | number;
  ordenId?: string;
  solicitudId?: string;
  folioSolicitud?: string;
  items?: ItemContenidoPaquete[];
  pesoKg?: number;
  dimensionesCm?: string;
  dimensiones?: string;
  descripcionContenido?: string;
  responsableEmpaque?: string;
  fechaEmpaque?: string;
  observaciones?: string;
  evidenciaDataUrl?: string;
}

export interface VerificacionLogistica {
  id: string; // ej. VER-LOG-2026-0001
  ordenId: string;
  solicitudId: string;
  folioSolicitud: string;
  productosCorrespondientes: boolean;
  cantidadesCorrectas: boolean;
  paquetesCompletos: boolean;
  seriesYLotesCoinciden: boolean;
  contenidoFisicoCoincide: boolean;
  incidenciasResueltasODocumentadas: boolean;
  datosDestinoCorrectos: boolean;
  resultado: 'Conforme' | 'Inconforme';
  responsableVerificacion: string;
  fechaVerificacion: string;
  observaciones?: string;
}

export interface EvidenciaEnvio {
  id: string;
  nombre: string;
  tipo: string;
  tamano?: number;
  dataUrl?: string;
  fechaSubida?: string;
}

export interface DespachoEnvio {
  id: string; // Identificador único ej. ENV-FCS-2026-0001
  numeroEnvio?: string;
  folioSolicitud?: string; // Conserva folio original de solicitud (ej. SOL-FCS-2026-0001)
  folioOriginal?: string;
  ordenId?: string;
  ordenPreparacionId?: string;
  solicitudId?: string;
  
  // Destino
  destinatario?: string;
  cargoDestinatario?: string;
  institucion?: string;
  entidadFederativa?: string;
  unidadSalud?: string;
  unidadSaludDestino?: string;
  destino?: string;
  direccionEntrega?: string;
  domicilioEntrega?: string;
  contactoTelefono?: string;
  telefonoDestinatario?: string;
  contactoEmail?: string;
  contactoDestinatario?: string;
  responsableRecepcion?: string;
  
  // Origen y Transporte
  bodegaOrigen?: string;
  bodegasOrigen?: string[];
  proveedorNombre?: string;
  transportista?: string; // Transportista o paquetería
  numeroGuia?: string; // Guía de rastreo (opcional si es entrega directa sin paquetería)
  tipoEntrega?: string;
  fechaDespacho?: string;
  responsableDespacho?: string;
  
  // Paquetes y cantidades despachadas
  paquetes?: PaqueteEnvio[];
  cantidadesDespachadas?: {
    productoId: string;
    productoCodigo: string;
    productoNombre: string;
    cantidad: number;
  }[];
  
  // Control de etapas visuales
  etapaActual?: EtapaLineaTiempoEnvio;
  
  // Incidencias y evidencias
  verificacion?: VerificacionLogistica;
  observaciones?: string;
  evidencias?: EvidenciaEnvio[];
  documentoAcuseFirmado?: any;
  incidencias?: any[];
  notificaciones?: any;
  despacho?: any;
  estado?: string;
  fechaCreacion?: string;
  requiereGuia?: boolean;
  guiaLogistica?: any;
  modalidadEntregaSinGuia?: any;
  rutaAgrupacion?: string;
  historialMovimientos?: any[];
  historialEventos?: {
    id: string;
    fechaHora: string;
    usuario: string;
    etapa: EtapaLineaTiempoEnvio | string;
    descripcion: string;
  }[];
}

export interface OrdenPreparacion {
  id: string; // ej. ORD-PREP-2026-0001
  solicitudId: string;
  folioSolicitud: string;
  folioOriginal?: string;
  unidadSalud?: string;
  fechaCreacion: string;
  creadoPor: string;
  responsablePreparacion?: string;
  estado: EstadoOrdenPreparacion;
  items: ItemOrdenPreparacion[];
  itemsPreparados?: any[];
  diferencias?: any[];
  paquetes: PaqueteEnvio[];
  verificacionLogistica?: VerificacionLogistica;
  verificacion?: any;
  lineaTiempo?: any;
  despacho?: DespachoEnvio;
  observacionesGenerales?: string;
}

export interface IncidenciaEnvio {
  id: string; // ej. INC-ENV-2026-0001
  solicitudId: string;
  folioSolicitud: string;
  ordenId?: string;
  envioId?: string;
  tipo: TipoIncidenciaEnvio | string;
  descripcion: string;
  productoCodigo?: string;
  productoNombre?: string;
  paqueteId?: string;
  registradoPor: string;
  fechaHora: string;
  estado: 'Pendiente' | 'En revision' | 'Resuelta';
  estadoSeguimiento?: string;
  resolucion?: string;
  atendidoPor?: string;
  fechaResolucion?: string;
}

export interface FiltrosEnviosState {
  busqueda: string;
  estadoOrden: string;
  etapaEnvio: string;
  institucion: string;
  entidad: string;
  fechaInicio: string;
  fechaFin: string;
}

export type LineaTiempo4Etapas = any;
export type OrdenPreparacionCompleta = OrdenPreparacion;
export type EnvioLogistico = DespachoEnvio;
export type ItemPreparado = ItemOrdenPreparacion;
export type DiferenciaPreparacion = any;
export type TipoDiferenciaPreparacion = any;
export type ItemPaquete = ItemContenidoPaquete;
export interface LoteCaducidadPreparado {
  lote: string;
  fechaCaducidad: string;
  cantidad: number;
}
export const ESTADO_ENVIO_LABELS: Record<string, string> = {
  'Listo para despacho': 'Listo para Despacho',
  'Revisado por Logística': 'Revisado por Logística',
  'En movimiento': 'En movimiento',
  'Entregado': 'Entregado',
  'Despachado': 'Despachado',
};

