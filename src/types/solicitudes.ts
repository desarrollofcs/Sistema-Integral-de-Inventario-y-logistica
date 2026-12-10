export type EstadoSolicitud =
  | 'Borrador'
  | 'Pendiente de validación'
  | 'En revisión'
  | 'Requiere ajuste'
  | 'Autorizada'
  | 'Autorizada parcialmente'
  | 'Sin autorización para surtir'
  | 'Rechazada'
  | 'Cancelada';

export type TipoSolicitud = 'Primera entrega' | 'Resurtimiento' | 'Reposición' | 'Otro';
export type PrioridadSolicitud = 'Normal' | 'Alta' | 'Urgente';
export type TipoEntregaLogistica = 'Directa a Unidad de Salud' | 'Concentrada en Entidad';

export type AutoridadValidacion = 'HGR' | 'RMR' | 'RTC';
export type ResultadoValidacionDireccion = 'Validada' | 'No validada' | 'Pendiente' | 'Pendiente de validación';

export interface EvidenciaDireccion {
  id: string;
  autoridad: AutoridadValidacion;
  usuarioRegistra: string;
  usuarioDecision?: string;
  resultado: ResultadoValidacionDireccion;
  fechaHora: string;
  tipoEvidencia: string;
  referenciaDocumento: string;
  observaciones?: string;
  evidenciaUrl?: string;
  imagenEvidenciaUrl?: string;
  evidenciaPadreId?: string;
  esAjusteCorrectivo?: boolean;
}

export type AutoridadDireccion = AutoridadValidacion;
export type TipoEvidenciaDireccion = string;
export type EvidenciaValidacionDireccion = EvidenciaDireccion;
export type EvaluacionPartidaInventario = ItemDictamenValidacion;
export type ResultadoGeneralDisponibilidad = 'Total' | 'Parcial' | 'Nula' | 'Pendiente';
export type EstadoDisponibilidadPartida = 'Suficiente' | 'Parcial' | 'Insuficiente' | 'Sin Existencia' | 'Disponible' | 'Parcialmente disponible' | 'No disponible';
export type ReglaAprobacionDireccion = any;
export type DistribucionDictamenValidacion = any;
export type ItemSolicitud = ItemSolicitudInput;

export interface ItemDictamenValidacion {
  itemId: string;
  productoId: string;
  productoCodigo: string;
  idCvp: string;
  productoNombre: string;
  cantidadSolicitada: number;
  cantidadDisponibleTotal: number;
  cantidadAutorizada: number;
  cantidadNoAutorizada: number;
  bodegaOrigenPropuesta?: string;
  proveedorSeleccionado?: string;
  justificacionDiferencia?: string;
  observacionesValidacion?: string;
  distribucionId?: string;
  unidadSaludDestino?: string;
  cluesIdentificador?: string;
  estadoDisponibilidad?: string;
  cantidadDisponible?: number;
  cantidadFaltante?: number;
  bodega?: string;
  observaciones?: string;
  desgloseBodegas?: { bodega: string; proveedor?: string; cantidadAsignadaPropuesta: number }[];
}

export interface DictamenValidacionLogistica {
  validacionesDireccion?: EvidenciaDireccion[];
  resultadoDireccionGeneral?: ResultadoValidacionDireccion;
  tieneAprobacionDireccion?: boolean;
  resultadoGeneralDisponibilidad?: 'Total' | 'Parcial' | 'Nula' | 'Pendiente';
  itemsDictamen?: ItemDictamenValidacion[];
  fechaRevisionLogistica?: string;
  usuarioRevisionLogistica?: string;
  observacionesLogistica?: string;
  bodegaOrigenPropuestaGeneral?: string;
  proveedorSeleccionadoGeneral?: string;
  observacionesRevision?: string;
  motivoDevolucionORechazo?: string;
  distribucionesDictamen?: any[];
  solicitudId?: string;
  estadoRevision?: string;
  revisadoPor?: string;
  rolRevisor?: string;
  fechaRevision?: string;
  folio?: string;
  emailRevisor?: string;
  evaluacionesPartidas?: any;
}

export interface ItemSolicitudInput {
  id: string;
  productoId: string;
  idCvp: string;
  productoCodigo: string;
  productoNombre: string;
  tipo: 'Equipo' | 'Insumo' | 'Producto';
  categoria: string;
  subcategoria: string;
  presentacion: string;
  cantidadSolicitada: number;
  varianteModelo?: string;
  observaciones?: string;
  especificacionAdicional?: string;
  marca?: string;
  modeloVersion?: string;
}

export interface DistribucionDestino {
  id: string;
  itemId?: string;
  productoId: string;
  productoCodigo: string;
  productoNombre: string;
  cantidadAsignada: number;
  cantidadSolicitada?: number;
  entidadFederativaDestino: string;
  unidadSaludDestino: string;
  cluesIdentificador?: string;
  responsableOperativo: string;
  observaciones?: string;
}

export interface HistorialSolicitud {
  id: string;
  fechaHora: string;
  estadoAnterior?: EstadoSolicitud;
  estadoNuevo: EstadoSolicitud;
  usuario: string;
  cargoUsuario?: string;
  motivoCambio?: string;
  detallesAdicionales?: string;
  accion?: string;
  observaciones?: string;
}

export interface Solicitud {
  id: string;
  folio: string;
  consecutivoInterno?: string;
  fechaSolicitud: string;
  tipoSolicitud: TipoSolicitud;
  prioridad: PrioridadSolicitud;
  alianza: string;
  institucion: string;
  entidadFederativa: string;
  unidadSalud: string;
  motivoJustificacion: string;
  
  // Proveedor y Bodega vinculados
  proveedorId?: string;
  proveedorNombre?: string;
  bodegaOrigenId?: string;
  bodegaOrigenNombre?: string;

  // Entrega Logística
  tipoEntregaLogistica: TipoEntregaLogistica;
  puntoEntrega: string;
  responsableOperativoGeneral: string;
  entidadRecepcion: string;
  responsableDestinatario: string;
  cargoDestinatario: string;
  telefonoDestinatario: string;
  emailDestinatario: string;
  domicilioEntrega: string;
  municipioAlcaldia: string;
  codigoPostal: string;
  entidadFederativaEntrega: string;
  referenciasIndicaciones?: string;
  referenciaPunto?: string;
  
  // Productos y Destinos
  items: ItemSolicitudInput[];
  distribuciones: DistribucionDestino[];
  
  // Solicitante
  solicitanteNombre: string;
  solicitanteCargo: string;
  solicitanteEmail?: string;
  solicitanteCiudad?: string;
  solicitanteTelefono?: string;
  solicitanteFecha: string;
  usuarioCaptura: string;
  
  // Evidencia de la Petición
  evidenciaDescripcion?: string;
  evidenciaImagen?: string;
  evidenciaNombreArchivo?: string;
  
  // Estado
  estado: EstadoSolicitud;
  revisionLogistica?: DictamenValidacionLogistica;
  dictamenLogistico?: DictamenValidacionLogistica;
  historial: HistorialSolicitud[];
}

export interface FiltrosSolicitudesState {
  busqueda: string;
  estado: string;
  prioridad: string;
  tipo: string;
  institucion: string;
  entidad: string;
  fechaInicio: string;
  fechaFin: string;
}
