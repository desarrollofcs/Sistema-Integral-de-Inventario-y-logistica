/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TipoProductoInventario = 'Activo' | 'Consumible' | 'Insumo' | 'Equipo' | 'Producto' | string;
export type TipoProcedenciaInventario = 'Proveedor externo' | 'Bodega FCS' | 'Transferencia' | 'Ingreso directo' | string;
export type TipoMovimiento = string;

export type ArchivoAdjuntoInventario = {
  id: string;
  nombre: string;
  url?: string;
  dataUrl?: string;
  fechaSubida?: string;
  tipo?: string;
  tamano?: string | number;
};

export type RegistrarIngresoDTO = any;
export type SolicitarBajaDTO = any;
export type EstadoExistencia = string;
export type TipoUbicacionBodega = string;

export type MotivoReingreso =
  | 'Dejó de operar / Inoperatividad total'
  | 'Deterioro / Daño físico grave'
  | 'Mantenimiento / Falla técnica recurrente'
  | 'Fin de vida útil programada'
  | 'Devolución de unidad de salud'
  | 'Garantía con fabricante / proveedor'
  | 'Término de comodato o programa'
  | 'Otro motivo técnico';

export type CondicionEquipoReingreso =
  | 'Deterioro grave / Irreparable (Inservible)'
  | 'Inoperativo / No enciende / Falla crítica'
  | 'Dañado pero reparable (Requiere mantenimiento mayor)'
  | 'Regular / Requiere calibración o mantenimiento preventivo'
  | 'Operativo / Buenas condiciones';

export type DisposicionReingreso =
  | 'Baja definitiva por reingreso'
  | 'Bodega de mantenimiento / Cuarentena técnica'
  | 'Reintegrar a inventario disponible';

export type EstatusMantenimiento =
  | 'En diagnóstico'
  | 'En reparación'
  | 'En espera de refacciones'
  | 'Pruebas técnicas'
  | 'Reparado / Listo para entrega'
  | 'Dictaminado para baja';

export interface NotaMantenimiento {
  id: string;
  fecha: string;
  usuario: string;
  nota: string;
  estatusPrevio?: EstatusMantenimiento | string;
  estatusNuevo?: EstatusMantenimiento | string;
}

export interface EquipoMantenimiento {
  id: string;
  existenciaId?: string;
  productoId: string;
  productoCodigo: string;
  productoNombre: string;
  tipoProducto?: string;
  numeroSerie: string;
  idSiil?: string;
  marca?: string;
  modelo?: string;
  origenRetorno: string;
  folioEnvioOriginal?: string;
  motivoReingreso: string;
  condicionEquipo: string;
  diagnosticoInicial: string;
  diagnosticoActualizado?: string;
  almacen: string;
  ubicacionFisica: string;
  tecnicoAsignado?: string;
  responsableIngreso: string;
  fechaIngreso: string;
  fechaUltimaActualizacion: string;
  estatusMantenimiento: EstatusMantenimiento;
  historialNotas?: NotaMantenimiento[];
  evidenciaImagen?: string;
  documentoRespaldo?: ArchivoAdjuntoInventario;
}

export interface RegistrarReingresoDTO {
  productoId: string;
  productoNombre: string;
  productoCodigo: string;
  tipoProducto?: string;
  cantidad: number;
  numeroSerie?: string;
  idSiil?: string;
  lote?: string;
  origenRetorno: string;
  folioEnvioOriginal?: string;
  motivoReingreso: MotivoReingreso | string;
  condicionEquipo: CondicionEquipoReingreso | string;
  diagnosticoTecnico: string;
  disposicion: DisposicionReingreso | string;
  almacenDestino: string;
  ubicacionFisica?: string;
  responsableReingreso: string;
  fechaReingreso?: string;
  documentoRespaldo?: ArchivoAdjuntoInventario;
  observaciones?: string;
  evidenciaImagen?: string;
}

export interface ProveedorInventario {
  id: string;
  nombre: string;
  rfc?: string;
}

export interface UnidadActivoInventario {
  id: string;
  numeroSerie: string;
  responsableAsignado: string;
  marca?: string;
  modelo?: string;
  ubicacion?: string;
  fechaCompra?: string;
  facturaCompra?: ArchivoAdjuntoInventario;
  numeroFactura?: string;
  tieneGarantia?: boolean;
  tipoGarantia?: string;
  mesesGarantia?: number;
  fechaVencimientoGarantia?: string;
  tipoProcedencia?: string;
  detalleProcedencia?: string;
  acuseDocumento?: ArchivoAdjuntoInventario;
  tipoBodega?: string;
  proveedorId?: string;
  proveedorNombre?: string;
  estado: EstadoExistencia;
  fechaIngreso?: string;
  observaciones?: string;
  fechaBaja?: string;
  motivoBaja?: string;
}

export type UnidadFisicaActivo = UnidadActivoInventario;

export interface LoteInventario {
  lote: string;
  fechaCompra?: string;
  fechaCaducidad?: string;
  cantidad: number;
  tipoPresentacion?: string;
  estadoEtiquetado?: string;
  cantidadCajas?: number;
  unidadesPorCaja?: number;
  unidadesSueltas?: number;
  tipoProcedencia?: string;
  detalleProcedencia?: string;
  acuseDocumento?: ArchivoAdjuntoInventario;
  tipoBodega?: string;
  proveedorId?: string;
  proveedorNombre?: string;
  fechaIngreso?: string;
  estado?: string;
}

export interface ExistenciaInventario {
  id: string;
  productoId: string;
  productoCodigo: string;
  idCvp?: string;
  productoNombre: string;
  categoria: string;
  subcategoria: string;
  marca: string;
  modelo: string;
  tipoProducto: string;
  tipoControl: string;
  unidadMedida: string;
  presentacion: string;
  almacen: string;
  ubicacion: string;
  tipoBodega: string;
  existenciaDisponible: number;
  stockMinimo: number;
  estado: EstadoExistencia;
  unidadesActivo: UnidadActivoInventario[];
  lotes: LoteInventario[];
  fechaIngreso: string;
  ultimaActualizacion: string;
  proveedorId?: string;
  proveedorNombre?: string;
  tipoProcedencia?: string;
  detalleProcedencia?: string;
  acuseDocumento?: ArchivoAdjuntoInventario;
  fechaCompra?: string;
  facturaCompra?: ArchivoAdjuntoInventario;
  numeroFactura?: string;
  tipoGarantia?: string;
  responsableGeneral?: string;
  observaciones?: string;
  evidenciaImagen?: string;
  imagenUrl?: string;
}

export interface MovimientoInventario {
  id: string;
  folio?: string;
  folioRegistro?: string;
  folioReferencia?: string;
  fecha?: string;
  almacenOrigen?: string;
  bodega?: string;
  tipo?: string;
  tipoMovimiento?: string;
  productoId?: string;
  productoNombre: string;
  productoCodigo: string;
  almacen?: string;
  ubicacion?: string;
  tipoBodega?: string;
  proveedorId?: string;
  proveedorNombre?: string;
  cantidad: number;
  existenciaAnterior?: number;
  existenciaPosterior?: number;
  justificacion?: string;
  responsable?: string;
  usuario?: string;
  origen?: string;
  destino?: string;
  fechaHora: string;
  tipoProcedencia?: string;
  detalleProcedencia?: string;
  acuseDocumento?: ArchivoAdjuntoInventario;
  tipoPresentacion?: string;
  estadoEtiquetado?: string;
  cantidadCajas?: number;
  unidadesPorCaja?: number;
  unidadesSueltas?: number;
  garantia?: string;
  tipoGarantia?: string;
  fechaCompra?: string;
  facturaCompra?: ArchivoAdjuntoInventario;
  numeroFactura?: string;
  identificadoresSiil?: string[];
  numerosSerie?: string[];
  lote?: string;
  fechaCaducidad?: string;
  observaciones?: string;
  evidenciaImagen?: string;
  referenciaDocumental?: string;
}

export interface HistorialReingresoBaja {
  id: string;
  unidadSalud: string;
  periodoUso: string;
  motivoReingreso: string;
  diagnostico: string;
  tecnico: string;
}

export interface SolicitudBajaInventario {
  id: string;
  folio: string;
  folioBaja?: string;
  existenciaId: string;
  productoId: string;
  productoNombre: string;
  productoCodigo: string;
  marca?: string;
  modelo?: string;
  almacen: string;
  ubicacion: string;
  cantidad: number;
  motivo: string;
  justificacion: string;
  solicitante: string;
  fechaSolicitud: string;
  estado: string;
  seriesAfectadas?: string[];
  idSiilAfectados?: string[];
  observacionesResolucion?: string;
  fechaResolucion?: string;
  resolutor?: string;
  historialReingresos?: HistorialReingresoBaja[];
}

