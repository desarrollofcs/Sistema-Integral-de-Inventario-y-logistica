/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type EstadoProducto = 'Activo' | 'Inactivo' | 'Pendiente de Definición';

export type EstadoSolicitud =
  | 'Pendiente'
  | 'En revisión'
  | 'Autorizada'
  | 'Rechazada'
  | 'Ejecutada';

export type TipoSolicitud = 'Alta de producto' | 'Baja de producto';

export type EstadoNotificacion =
  | 'Pendiente de configuración'
  | 'Simulado'
  | 'Enviado'
  | 'Error';

export type RolUsuarioDemo = 'Consulta' | 'Operativo' | 'Administrador SIIL';

export interface VarianteProducto {
  id: string; // ej. SIIL-CVP-0001
  codigoVariante: string; // Clave CVP oficial
  nombreVariante: string;
  codigoBarras?: string;
  sku?: string;
  caracteristicas: { clave: string; valor: string }[];
  unidad: string;
  presentacion: string;
  registroSanitario?: string;
  numeroSerie?: string; // N/A en catálogo maestro, se asigna en inventario físico
  observaciones?: string;
  documentoFactura?: string;
  evidenciaImagen?: string;
  estado: 'Activa' | 'Inactiva';
}

export interface ProductoCatalogo {
  id: string; // Identificador único (ID_Producto, ej. SIIL-P0001-0001 o SIIL-P0004-0002)
  idCvp: string; // Clave CVP de agrupación (ej. SIIL-P0001, SIIL-P0004)
  idProducto: string; // Clave específica del producto/modelo (ej. SIIL-P0001-0001, SIIL-P0004-0001)
  codigoOriginal: string; // Código original institucional
  idCvpPrincipal?: string; // Clave CVP principal
  nombreEstandarizado: string;
  categoria: string;
  subcategoria: string;
  familia: string;
  tipoProducto: string; // Activo, Insumo, etc.
  tipoControl: string; // Control unitario, Lote y Caducidad, etc. (En catálogo no se requiere número de serie)
  marca: string;
  modelo: string;
  unidadMedida: string;
  presentacion: string;
  registroSanitario?: string;
  numeroSerie?: string; // No requerido en catálogo maestro (asignación exclusiva en inventario físico)
  documentoFactura?: string;
  evidenciaImagen?: string;
  estado: EstadoProducto;
  descripcion: string;
  observaciones: string;
  fechaCreacion: string;
  fechaActualizacion: string;
  variantes: VarianteProducto[];
  dependenciasInventario?: {
    almacen: string;
    cantidad: number;
    tieneMovimientos: boolean;
  }[];
  dependenciasSolicitudes?: number;
  origenArchivo?: string;
  hojaOrigen?: string;
}

export interface SolicitudCatalogo {
  folio: string; // ej. CAT-000001
  tipoSolicitud: TipoSolicitud;
  productoId?: string; // Para baja o identificador asignado
  productoNombre: string;
  codigoOriginal?: string; // Código de origen / Clave CVP propuesta
  categoria?: string;
  subcategoria?: string;
  familia?: string;
  tipoProducto?: string;
  tipoControl?: string;
  unidadMedida?: string;
  presentacion?: string;
  marca?: string;
  modelo?: string;
  registroSanitario?: string;
  especificaciones?: string;
  descripcion?: string;
  observaciones?: string;
  // Campos del Paso 4: Variantes Comerciales
  variantesPropuestas?: VarianteProducto[];
  // Campos del Paso 5: Justificación Obligatoria
  justificacion: string; // Obligatoria: motivo y necesidad operativa
  justificacionDiferenciacion?: string; // Obligatoria si se detecta similitud/duplicado potencial
  motivoAlta?: string;
  necesidadOperativa?: string;
  programaArea?: string; // Programa o área solicitante
  documentosSoporte?: { nombre: string; tamano?: string }[];
  camposNoAplica?: string[];
  // Propuesta de nueva clasificación
  propuestaNuevaClasificacion?: {
    esNuevaCategoria?: boolean;
    nuevaCategoria?: string;
    esNuevaSubcategoria?: boolean;
    nuevaSubcategoria?: string;
    esNuevaFamilia?: boolean;
    nuevaFamilia?: string;
  };
  motivoBaja?: string;
  evidencias?: string[];
  evidenciaImagen?: string;
  solicitante: {
    nombre: string;
    email: string;
    rol: string;
  };
  fecha: string;
  estado: EstadoSolicitud;
  administradorResponsable?: string;
  fechaResolucion?: string;
  observacionesResolucion?: string;
  notificacion: {
    estado: EstadoNotificacion;
    destinatario: string;
    fechaEnvio?: string;
    asunto: string;
    cuerpo: string;
  };
}

export interface RegistroBitacora {
  id: string;
  folioOperacion: string;
  tipoMovimiento:
    | 'Alta de producto'
    | 'Baja de producto'
    | 'Inactivación lógica'
    | 'Modificación'
    | 'Modificación de producto'
    | 'Importación masiva'
    | 'Rechazo de solicitud';
  productoId: string;
  productoNombre: string;
  usuario: string;
  fechaHora: string;
  informacionAnterior?: Record<string, any>;
  informacionNueva: Record<string, any>;
  justificacion: string;
  estadoAutorizacion: string;
  administrador: string;
  resultadoEjecucion: 'Éxito' | 'Bloqueado por dependencias' | 'Rechazado';
  estadoNotificacion: EstadoNotificacion;
}

export interface ErrorFilaExcel {
  fila: number;
  campo: string;
  valor: any;
  mensaje: string;
  tipo: 'error' | 'advertencia';
}

export interface RegistroDuplicadoImportacion {
  fila: number;
  codigo: string;
  nombre: string;
  motivo: string;
  hoja: string;
}

export interface RegistroIncompletoImportacion {
  fila: number;
  campo: string;
  mensaje: string;
  hoja: string;
}

export interface ResumenImportacionExcel {
  nombreArchivo: string;
  hojasDetectadas: {
    nombre: string;
    totalFilas: number;
    encabezados: string[];
  }[];
  totalFilas: number;
  registrosValidos: number;
  registrosPendientes: number;
  registrosIncompletos: number;
  posiblesDuplicados: number;
  registrosRechazados: number;
  variantesDetectadas: number;
  erroresPorFila: ErrorFilaExcel[];
  listaDuplicados?: RegistroDuplicadoImportacion[];
  listaIncompletos?: RegistroIncompletoImportacion[];
  diferenciasVersiones?: string[];
  fechaImportacion: string;
}

export interface ItemImportacionCorroboracion {
  indice: number;
  idCvp: string; // Consecutivo institucional SIIL-CVP-XXXX
  idProducto: string; // Clave de producto SIIL-PXXXX o SIIL-PXXXX-V2
  nombreEstandarizado: string;
  tipoProducto: string; // Activo o Insumo
  categoria: string;
  subcategoria: string;
  familia?: string;
  tipoControl?: string;
  marca: string;
  modelo: string;
  unidadMedida: string;
  presentacion: string;
  registroSanitario?: string;
  descripcion?: string;
  observaciones?: string;
  tipoRegistro: 'nuevo' | 'nueva_version' | 'observacion' | 'incompleto';
  motivoRegistro: string;
  esValido: boolean;
  seleccionado: boolean;
  productoBaseId?: string; // ID original si es cambio de versión (ej. SIIL-P0001)
}
