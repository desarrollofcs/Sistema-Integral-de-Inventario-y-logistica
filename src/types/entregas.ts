/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SIIL — Tipos y Modelos de Datos para la Sección 5: Entregas y Recepción
 * Conforme al Diagrama Oficial "SIIL — Fase 2.4: Entregas"
 */

export type SubTabEntregas =
  | 'envios_pendientes'
  | 'recepciones_confirmadas'
  | 'entregas_concentradas'
  | 'incidencias_recepcion';

export type EstadoRecepcion =
  | 'Pendiente de recepción'
  | 'En revisión física'
  | 'Recepción conforme'
  | 'Con diferencias / Parcial'
  | 'Recepción no conforme'
  | 'Cerrada'
  | 'Conforme'
  | 'Con observaciones'
  | 'Expediente cerrado'
  | string;

export type TipoResultadoPartida =
  | 'Conforme'
  | 'Recibida parcialmente'
  | 'Dañada'
  | 'No recibida'
  | 'Pendiente de revisión';

export interface ItemRecepcion {
  itemId: string;
  productoId: string;
  productoCodigo: string;
  idCvp: string;
  productoNombre: string;
  tipo?: 'Equipo' | 'Insumo' | 'Producto';
  cantidadDespachada: number;
  cantidadRecibida: number;
  cantidadPendiente: number; // cantidadDespachada - cantidadRecibida
  cantidadDamaged?: number;
  numerosSerieEsperados?: string[];
  numerosSerieRecibidos?: string[];
  lote?: string;
  fechaCaducidad?: string;
  resultado: TipoResultadoPartida;
  observaciones?: string;
}

export interface FirmaReceptor {
  nombreReceptor: string;
  cargo: string;
  institucionUnidad: string;
  telefonoEmail?: string;
  fechaHoraCaptura: string;
  firmaDataUrl: string; // SVG or Canvas base64 string
  evidenciaUrl?: string;
  observaciones?: string;
}

export interface AcuseRecepcion {
  id: string; // ACU-REC-YYYYMMDD-001
  folioSolicitud: string;
  numeroEnvio: string;
  eventoRecepcionId: string;
  fechaHora: string;
  firma: FirmaReceptor;
  conforme: boolean;
  resumenCantidades: {
    totalEnviado: number;
    totalRecibido: number;
    totalConDiferencia: number;
  };
  hashIntegridad: string;
}

export interface RedistribucionDestinoFinal {
  id: string;
  puntoConcentracion: string;
  unidadSaludDestinoFinal: string;
  clues?: string;
  responsableDestinoFinal: string;
  cargoResponsable: string;
  telefonoContacto?: string;
  itemsRedistribuidos: { productoCodigo: string; productoNombre: string; cantidad: number }[];
  fechaHoraEntrega: string;
  confirmado: boolean;
  acuseDestinoUrl?: string;
  observaciones?: string;
}

export type TipoIncidenciaRecepcion =
  | 'Faltante'
  | 'Producto dañado'
  | 'Entrega incompleta'
  | 'Receptor incorrecto'
  | 'Dirección incorrecta'
  | 'Serie o lote distinto'
  | 'Documentación faltante'
  | 'Entrega fallida'
  | 'Otra incidencia';

export interface IncidenciaRecepcion {
  id: string;
  recepcionId: string;
  folioOriginal: string;
  numeroEnvio: string;
  tipo: TipoIncidenciaRecepcion;
  descripcion: string;
  responsableSeguimiento: string;
  fechaRegistro: string;
  evidenciaUrl?: string;
  estado: 'Abierta' | 'En conciliación' | 'Resuelta' | 'Cerrada';
  resolucion?: string;
  fechaResolucion?: string;
}

export interface EventoAuditoriaRecepcion {
  id: string;
  fechaHora: string;
  evento: string;
  usuario: string;
  detalles: string;
}

export interface DocumentoAcuse {
  id: string;
  nombreArchivo: string;
  tipoArchivo: 'pdf' | 'jpg' | 'png' | 'jpeg' | string;
  tamanoBytes?: number;
  tamanoFormateado?: string;
  fechaSubida: string;
  usuarioSubida: string;
  urlOrBase64: string;
  esPdf?: boolean;
  observaciones?: string;
}

export interface RegistroRecepcion {
  id: string; // REC-2026-001
  envioId: string;
  solicitudId: string;
  folioOriginal: string;
  numeroEnvio: string;
  
  // Fechas diferenciadas
  fechaHoraEfectiva: string; // Fecha real en que se recibió en el punto físico
  fechaHoraRegistro: string; // Fecha en que se captura en el SIIL

  // Punto físico y receptor
  puntoFisicoRecepcion: string;
  tipoPunto: 'Directo a Unidad de Salud' | 'Punto Concentrador Estatal';
  receptor?: FirmaReceptor;

  // Inspección física
  paquetesEnviadosCount: number;
  paquetesRecibidosCount: number;
  condicionesEmpaque: 'Excelente' | 'Buen estado' | 'Empaque dañado' | 'Sellos violentados';
  
  // Items y verificación
  itemsRecepcion: ItemRecepcion[];
  esConforme: boolean;
  estadoRecepcion: EstadoRecepcion;

  // Acuse y Documentación Firmada
  acuse?: AcuseRecepcion;
  documentoAcuseFirmado?: DocumentoAcuse;
  documentosAcuse?: DocumentoAcuse[];
  
  // Entregas concentradas y redistribución a destino final
  redistribucionesDestinoFinal?: RedistribucionDestinoFinal[];

  // Incidencias
  incidencias: IncidenciaRecepcion[];

  // Cierre administrativo
  cierreDefinitivo?: {
    cerrado: boolean;
    fechaHoraCierre?: string;
    usuarioCierre?: string;
    observaciones?: string;
  };

  // Historial auditado e inmutable
  historialAuditado: EventoAuditoriaRecepcion[];
}

export interface FiltrosEntregasState {
  busqueda: string;
  estado: string;
  entidad: string;
  tipoEntrega: string;
  fechaInicio: string;
  fechaFin: string;
}
