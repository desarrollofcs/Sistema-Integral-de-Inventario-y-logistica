/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RegistrarIngresoDTO, TipoProductoInventario } from './inventario';

export type EstadoFilaCargaMasiva = 'Lista para registrar' | 'Con error' | 'Requiere revisión';

export interface FilaCargaMasivaInventario {
  filaExcel: number;
  datosCrudos: Record<string, any>;

  // Campos parseados
  idProductoOCodigoInput: string;
  productoId?: string;
  productoCodigo?: string;
  productoNombre?: string;
  
  cantidad: number;
  fechaIngreso: string;
  ubicacionMaestra: string; // Una de las 4 autorizadas
  ubicacionInterna: string;
  tipoProducto: TipoProductoInventario; // 'Activo' | 'Insumo'
  procedencia?: string;
  proveedorNombre?: string;
  proveedorId?: string;
  
  marca?: string;
  modelo?: string;
  responsableAsignado?: string;
  numerosSerie: string[];
  
  lote?: string;
  fechaCaducidad?: string;
  tipoPresentacion?: string;
  cantidadCajas?: number;
  unidadesPorCaja?: number;
  unidadesSueltas?: number;
  stockMinimo?: number;
  
  referenciaDocumental?: string;
  observaciones?: string;

  // Estado de validación
  estadoFila: EstadoFilaCargaMasiva;
  errores: string[];
  advertencias: string[];
  seleccionada: boolean;

  // DTO listo para registar
  dto?: RegistrarIngresoDTO;
}

export interface ResumenCargaMasivaResultado {
  totalDetectadas: number;
  totalValidas: number;
  totalConError: number;
  totalSeleccionadas: number;
  creados: number;
  rechazados: number;
  omitidos: number;
  erroresEncontrados: { fila: number; producto: string; error: string }[];
}
