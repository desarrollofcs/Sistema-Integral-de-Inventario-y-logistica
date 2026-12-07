/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import { ProductoCatalogo } from '../types/catalogo';
import { ExistenciaInventario, TipoProductoInventario } from '../types/inventario';
import {
  FilaCargaMasivaInventario,
  EstadoFilaCargaMasiva,
} from '../types/cargaMasivaInventario';
import {
  UBICACIONES_BODEGA_PERMITIDAS,
  normalizarNombreBodega,
} from '../data/inventarioInitialData';
import { descargarLibroExcel } from './excelService';

/**
 * Normaliza nombres de encabezados para mapeo flexible
 */
function normalizeHeaderKey(header: string): string {
  return header
    .toString()
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]/g, '_');
}

/**
 * Normaliza valores de celdas para comparación segura
 */
function normalizeValue(val: any): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

/**
 * 1. Genera y descarga la plantilla oficial de carga masiva en Excel (.xlsx)
 */
export function generarYDescargarPlantillaCargaMasiva(
  productosActivos: ProductoCatalogo[] = []
): void {
  const workbook = XLSX.utils.book_new();

  // HOJA 1: Instrucciones y Reglas de Captura
  const filasInstrucciones = [
    {
      'Sección / Campo': 'GUÍA GENERAL DE INGRESO MASIVO A INVENTARIO',
      'Regla / Descripción':
        'Esta plantilla permite registrar múltiples insumos, piezas o activos en el módulo de Inventario. La información subida pasará por una pantalla de corroboración previa antes de registrarse.',
      'Obligatorio': 'SÍ',
      'Ejemplo': 'Ver hojas "Carga de inventario" y "Catálogos de referencia"',
    },
    {
      'Sección / Campo': 'ID_Producto_o_Codigo',
      'Regla / Descripción':
        'ID institucional (ej. SIIL-P0001-0001), Clave CVP (ej. SIIL-CVP-0001) o Nombre exacto registrado en el Catálogo Maestro.',
      'Obligatorio': 'SÍ',
      'Ejemplo': 'SIIL-P0001-0001 o SIIL-CVP-0001',
    },
    {
      'Sección / Campo': 'Cantidad',
      'Regla / Descripción':
        'Número total de piezas o unidades físicas a ingresar. Debe ser un entero positivo mayor a 0.',
      'Obligatorio': 'SÍ',
      'Ejemplo': '10',
    },
    {
      'Sección / Campo': 'Fecha_Ingreso',
      'Regla / Descripción': 'Fecha de recepción o registro en formato YYYY-MM-DD.',
      'Obligatorio': 'NO (Defecto hoy)',
      'Ejemplo': '2026-11-05',
    },
    {
      'Sección / Campo': 'Ubicacion_Maestra',
      'Regla / Descripción':
        'Debe corresponder a una de las 4 bodegas autorizadas: 1) Bodega 1, 2) Bodega 2, 3) Bodega 3, 4) Bodega 4.',
      'Obligatorio': 'SÍ',
      'Ejemplo': 'Bodega 1',
    },
    {
      'Sección / Campo': 'Ubicacion_Fisica_Interna',
      'Regla / Descripción':
        'Pasillo, estante, rack, nivel o zona interna dentro de la bodega.',
      'Obligatorio': 'SÍ',
      'Ejemplo': 'Pasillo 2 · Rack B · Nivel 1',
    },
    {
      'Sección / Campo': 'Tipo_Producto',
      'Regla / Descripción':
        'Especifique "Activo" (para equipo con número de serie) o "Insumo" (consumible o lote).',
      'Obligatorio': 'SÍ',
      'Ejemplo': 'Activo o Insumo',
    },
    {
      'Sección / Campo': 'Proveedor',
      'Regla / Descripción':
        'Nombre del proveedor (opcional o de procedencia según corresponda).',
      'Obligatorio': 'NO',
      'Ejemplo': 'Proveedor Médico S.A. de C.V.',
    },
    {
      'Sección / Campo': 'Numeros_de_Serie',
      'Regla / Descripción':
        'Requerido si Tipo_Producto es "Activo". Si ingresa más de 1 unidad, separe las series por comas (,) o barras (|). La cantidad de series debe ser igual a la Cantidad ingresada.',
      'Obligatorio': 'Condicional (Activo)',
      'Ejemplo': 'SN-EQUIPO-001, SN-EQUIPO-002, SN-EQUIPO-003',
    },
    {
      'Sección / Campo': 'Lote y Fecha_Caducidad',
      'Regla / Descripción':
        'Requerido para insumos o consumibles sujetos a caducidad. Formato fecha YYYY-MM-DD.',
      'Obligatorio': 'Condicional (Insumo)',
      'Ejemplo': 'LOTE-2026-X / 2028-12-31',
    },
  ];

  const wsInstrucciones = XLSX.utils.json_to_sheet(filasInstrucciones);
  wsInstrucciones['!cols'] = [
    { wch: 25 },
    { wch: 60 },
    { wch: 20 },
    { wch: 35 },
  ];
  XLSX.utils.book_append_sheet(workbook, wsInstrucciones, 'Instrucciones');

  // HOJA 2: Carga de inventario (Plantilla vacía para llenar por el usuario)
  const encabezadosCarga = [
    {
      ID_Producto_o_Codigo: '',
      Cantidad: '',
      Fecha_Ingreso: '',
      Ubicacion_Maestra: '',
      Ubicacion_Fisica_Interna: '',
      Tipo_Producto: '',
      Procedencia: '',
      Proveedor: '',
      Marca: '',
      Modelo: '',
      Responsable_Asignado: '',
      Numeros_de_Serie: '',
      Lote: '',
      Fecha_Caducidad: '',
      Presentacion: '',
      Cantidad_Cajas: '',
      Unidades_por_Caja: '',
      Unidades_Sueltas: '',
      Stock_Minimo: '',
      Referencia_Documental: '',
      Observaciones: '',
    },
  ];

  // Generar hoja con encabezados limpios sin filas ficticias de datos
  const wsCarga = XLSX.utils.json_to_sheet(encabezadosCarga, { header: Object.keys(encabezadosCarga[0]) });
  // Eliminar la fila vacía de inicialización para dejar 0 filas de datos
  wsCarga['!ref'] = 'A1:U1';

  wsCarga['!cols'] = [
    { wch: 22 }, // ID_Producto_o_Codigo
    { wch: 10 }, // Cantidad
    { wch: 14 }, // Fecha_Ingreso
    { wch: 38 }, // Ubicacion_Maestra
    { wch: 28 }, // Ubicacion_Fisica_Interna
    { wch: 14 }, // Tipo_Producto
    { wch: 18 }, // Procedencia
    { wch: 28 }, // Proveedor
    { wch: 16 }, // Marca
    { wch: 16 }, // Modelo
    { wch: 24 }, // Responsable_Asignado
    { wch: 35 }, // Numeros_de_Serie
    { wch: 16 }, // Lote
    { wch: 14 }, // Fecha_Caducidad
    { wch: 16 }, // Presentacion
    { wch: 14 }, // Cantidad_Cajas
    { wch: 16 }, // Unidades_por_Caja
    { wch: 14 }, // Unidades_Sueltas
    { wch: 12 }, // Stock_Minimo
    { wch: 22 }, // Referencia_Documental
    { wch: 30 }, // Observaciones
  ];
  XLSX.utils.book_append_sheet(workbook, wsCarga, 'Carga de inventario');

  // HOJA 3: Catálogos de referencia
  const filasBodegasRef = [
    { 'No.': 1, 'Bodega Autorizada SIIL': 'Bodega 1', 'Alias Aceptados': 'Logística principal, Ubicación en Bodega de Logística Principal' },
    { 'No.': 2, 'Bodega Autorizada SIIL': 'Bodega 2', 'Alias Aceptados': 'Logística local, Bodega de Logística Local' },
    { 'No.': 3, 'Bodega Autorizada SIIL': 'Bodega 3', 'Alias Aceptados': 'FCS, Logística FCS, Bodega de FCS' },
    { 'No.': 4, 'Bodega Autorizada SIIL': 'Bodega 4', 'Alias Aceptados': 'Logística Proveedor, Bodega de Proveedor' },
  ];

  const wsBodegasRef = XLSX.utils.json_to_sheet(filasBodegasRef);
  wsBodegasRef['!cols'] = [{ wch: 6 }, { wch: 25 }, { wch: 45 }];
  XLSX.utils.book_append_sheet(workbook, wsBodegasRef, 'Bodegas Autorizadas');

  // Lista de productos activos del Catálogo Maestro como consulta de referencia
  if (productosActivos.length > 0) {
    const filasProductosRef = productosActivos.map((p) => ({
      'ID_CVP': p.idCvp || p.id,
      'ID_Producto': p.idProducto || p.codigoOriginal,
      'Nombre Estandarizado': p.nombreEstandarizado,
      'Tipo Producto': p.tipoProducto,
      'Categoría': p.categoria,
      'Marca': p.marca || 'N/A',
      'Modelo': p.modelo || 'N/A',
      'Tipo Control': p.tipoControl || 'Cantidad',
    }));
    const wsProductosRef = XLSX.utils.json_to_sheet(filasProductosRef);
    wsProductosRef['!cols'] = [
      { wch: 16 },
      { wch: 18 },
      { wch: 40 },
      { wch: 14 },
      { wch: 25 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
    ];
    XLSX.utils.book_append_sheet(workbook, wsProductosRef, 'Catálogo Maestro Referencia');
  }

  descargarLibroExcel(workbook, 'SIIL_Plantilla_Carga_Masiva_Inventario.xlsx');
}

/**
 * 2. Lee y valida un archivo Excel subido contra las reglas de Inventario
 */
export async function leerYValidarExcelCargaMasiva(
  file: File,
  productosCatalogo: ProductoCatalogo[],
  existenciasActuales: ExistenciaInventario[]
): Promise<FilaCargaMasivaInventario[]> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });

  // Seleccionar la hoja adecuada
  let sheetName = workbook.SheetNames.find(
    (s) => s.toLowerCase().includes('carga') || s.toLowerCase().includes('inventario')
  );

  if (!sheetName) {
    sheetName = workbook.SheetNames.find((s) => !s.toLowerCase().includes('instruc'));
  }
  if (!sheetName) {
    sheetName = workbook.SheetNames[0];
  }

  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new Error('No se encontró la hoja de datos en el archivo Excel.');
  }

  const rawJson: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  if (!rawJson || rawJson.length === 0) {
    throw new Error('El archivo Excel no contiene filas de datos para registrar.');
  }

  // Colección de números de serie presentes en existencias actuales para validación de duplicados
  const seriesExistentesEnSistema = new Set<string>();
  existenciasActuales.forEach((e) => {
    (e.unidadesActivo || []).forEach((u) => {
      if (u.numeroSerie && u.estado !== 'Baja autorizada') {
        seriesExistentesEnSistema.add(u.numeroSerie.trim().toLowerCase());
      }
    });
  });

  // Rastrear series dentro de la misma carga masiva para evitar duplicados en el mismo archivo
  const seriesEnMismaCarga = new Set<string>();

  const resultados: FilaCargaMasivaInventario[] = [];

  rawJson.forEach((row, index) => {
    const filaExcel = index + 2; // Considerando cabecera en fila 1

    // Normalización de encabezados
    const mapaCampos: Record<string, any> = {};
    Object.entries(row).forEach(([key, val]) => {
      const k = normalizeHeaderKey(key);
      mapaCampos[k] = val;
    });

    // Extraer valores crudos
    const rawCode =
      normalizeValue(mapaCampos['ID_PRODUCTO_O_CODIGO']) ||
      normalizeValue(mapaCampos['ID_PRODUCTO']) ||
      normalizeValue(mapaCampos['ID_CVP']) ||
      normalizeValue(mapaCampos['CODIGO']) ||
      normalizeValue(mapaCampos['PRODUCTO']) ||
      normalizeValue(mapaCampos['CLAVE']);

    const rawCantidad =
      mapaCampos['CANTIDAD'] !== undefined ? mapaCampos['CANTIDAD'] : mapaCampos['CANT'];

    const rawFechaIngreso = normalizeValue(mapaCampos['FECHA_INGRESO']) || normalizeValue(mapaCampos['FECHA']);

    const rawUbicacionMaestra =
      normalizeValue(mapaCampos['UBICACION_MAESTRA']) ||
      normalizeValue(mapaCampos['BODEGA']) ||
      normalizeValue(mapaCampos['ALMACEN']);

    const rawUbicacionInterna =
      normalizeValue(mapaCampos['UBICACION_FISICA_INTERNA']) ||
      normalizeValue(mapaCampos['UBICACION_INTERNA']) ||
      normalizeValue(mapaCampos['UBICACION']);

    const rawTipoProducto =
      normalizeValue(mapaCampos['TIPO_PRODUCTO']) || normalizeValue(mapaCampos['TIPO']);

    const rawProcedencia =
      normalizeValue(mapaCampos['PROCEDENCIA']) || normalizeValue(mapaCampos['TIPO_PROCEDENCIA']);

    const rawProveedor =
      normalizeValue(mapaCampos['PROVEEDOR']) || normalizeValue(mapaCampos['PROVEEDOR_NOMBRE']);

    const rawMarca = normalizeValue(mapaCampos['MARCA']);
    const rawModelo = normalizeValue(mapaCampos['MODELO']);
    const rawResponsable =
      normalizeValue(mapaCampos['RESPONSABLE_ASIGNADO']) || normalizeValue(mapaCampos['RESPONSABLE']);

    const rawSeries =
      normalizeValue(mapaCampos['NUMEROS_DE_SERIE']) ||
      normalizeValue(mapaCampos['NUMEROS_SERIE']) ||
      normalizeValue(mapaCampos['SERIES']) ||
      normalizeValue(mapaCampos['SERIE']) ||
      normalizeValue(mapaCampos['N_S']);

    const rawLote = normalizeValue(mapaCampos['LOTE']);
    const rawFechaCaducidad =
      normalizeValue(mapaCampos['FECHA_CADUCIDAD']) || normalizeValue(mapaCampos['CADUCIDAD']);

    const rawPresentacion = normalizeValue(mapaCampos['PRESENTACION']);
    const rawCantidadCajas = mapaCampos['CANTIDAD_CAJAS'];
    const rawUnidadesPorCaja = mapaCampos['UNIDADES_POR_CAJA'];
    const rawUnidadesSueltas = mapaCampos['UNIDADES_SUELTAS'];
    const rawStockMinimo = mapaCampos['STOCK_MINIMO'];
    const rawRefDoc =
      normalizeValue(mapaCampos['REFERENCIA_DOCUMENTAL']) || normalizeValue(mapaCampos['REFERENCIA']);
    const rawObs = normalizeValue(mapaCampos['OBSERVACIONES']);

    // Ignorar filas completamente vacías
    const esFilaVacia = !rawCode && (rawCantidad === '' || rawCantidad === undefined) && !rawUbicacionMaestra && !rawUbicacionInterna;
    if (esFilaVacia) return;

    const errores: string[] = [];
    const advertencias: string[] = [];

    // 1. Validar producto en Catálogo Maestro
    if (!rawCode) {
      errores.push('Falta el ID de Producto, Clave CVP o Código de Catálogo Maestro.');
    }

    const prodCatalogo = productosCatalogo.find((p) => {
      const codeClean = rawCode.toLowerCase();
      return (
        p.id.toLowerCase() === codeClean ||
        p.codigoOriginal.toLowerCase() === codeClean ||
        (p.idProducto && p.idProducto.toLowerCase() === codeClean) ||
        (p.idCvp && p.idCvp.toLowerCase() === codeClean) ||
        p.nombreEstandarizado.toLowerCase() === codeClean
      );
    });

    if (rawCode && !prodCatalogo) {
      errores.push(`El producto "${rawCode}" no existe en el Catálogo Maestro.`);
    } else if (prodCatalogo && prodCatalogo.estado !== 'Activo') {
      errores.push(
        `El producto "${prodCatalogo.nombreEstandarizado}" no está Activo en el Catálogo Maestro (Estado actual: ${prodCatalogo.estado}).`
      );
    }

    // 2. Validar Ubicación Maestra (Bodega Autorizada)
    const bodegaNormalizada = normalizarNombreBodega(rawUbicacionMaestra);
    if (!rawUbicacionMaestra) {
      errores.push('Falta la Ubicación Maestra en Bodega.');
    } else if (!UBICACIONES_BODEGA_PERMITIDAS.includes(bodegaNormalizada as any)) {
      errores.push(
        `La ubicación maestra "${rawUbicacionMaestra}" no es válida. Debe ser una de las 4 bodegas autorizadas (Bodega 1, Bodega 2, Bodega 3 o Bodega 4).`
      );
    }

    // 3. Validar Ubicación Física Interna
    if (!rawUbicacionInterna) {
      errores.push('La Ubicación Física Interna (pasillo, estante o nivel) es obligatoria.');
    }

    // 4. Validar Cantidad
    const cantidad = parseInt(String(rawCantidad), 10);
    if (isNaN(cantidad) || cantidad <= 0) {
      errores.push('La cantidad debe ser un número entero mayor a cero.');
    }

    // 5. Determinar Tipo de Producto (Activo vs Insumo)
    let tipoProducto: TipoProductoInventario = 'Insumo';
    if (rawTipoProducto) {
      const tNorm = rawTipoProducto.toLowerCase();
      if (tNorm.includes('activo') || tNorm.includes('equipo')) {
        tipoProducto = 'Activo';
      }
    } else if (prodCatalogo) {
      const tNorm = (prodCatalogo.tipoProducto || '').toLowerCase();
      const esActivo =
        tNorm === 'activo' ||
        (tNorm.includes('activo') && !tNorm.includes('insumo') && !tNorm.includes('consumible')) ||
        (prodCatalogo.tipoControl?.toLowerCase().includes('serie') && tNorm !== 'consumible');
      tipoProducto = esActivo ? 'Activo' : 'Insumo';
    }

    // 6. Validar Números de Serie para Activos
    const numerosSerieParsed: string[] = [];
    if (rawSeries) {
      const splitSeries = rawSeries
        .split(/[,|\n;]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      numerosSerieParsed.push(...splitSeries);
    }

    if (tipoProducto === 'Activo') {
      if (!isNaN(cantidad) && cantidad > 0) {
        if (numerosSerieParsed.length !== cantidad) {
          errores.push(
            `Para productos tipo Activo, la cantidad (${cantidad}) debe coincidir exactamente con el número de series indicados (${numerosSerieParsed.length} encontrados).`
          );
        }
      }

      // Validar duplicados de números de serie
      numerosSerieParsed.forEach((s) => {
        const sClean = s.toLowerCase();
        if (seriesExistentesEnSistema.has(sClean)) {
          errores.push(`El número de serie "${s}" ya existe registrado en el inventario activo.`);
        }
        if (seriesEnMismaCarga.has(sClean)) {
          errores.push(`El número de serie "${s}" está duplicado en este mismo archivo Excel.`);
        } else {
          seriesEnMismaCarga.add(sClean);
        }
      });
    }

    // 7. Determinar Estado de la Fila
    let estadoFila: EstadoFilaCargaMasiva = 'Lista para registrar';
    let seleccionada = true;

    if (errores.length > 0) {
      estadoFila = 'Con error';
      seleccionada = false;
    } else if (advertencias.length > 0) {
      estadoFila = 'Requiere revisión';
      seleccionada = true;
    }

    // 8. Construir DTO si la fila es válida
    const fechaIngresoFinal = rawFechaIngreso || new Date().toISOString().split('T')[0];

    const dto =
      errores.length === 0 && prodCatalogo
        ? {
            productoId: prodCatalogo.id,
            evidenciaImagen: prodCatalogo.evidenciaImagen,
            cantidad: cantidad,
            fechaIngreso: fechaIngresoFinal,
            almacen: bodegaNormalizada,
            ubicacion: rawUbicacionInterna,
            tipoBodega: bodegaNormalizada,
            proveedorNombre: rawProveedor || undefined,
            tipoProducto: tipoProducto,
            tipoProcedencia:
              rawProcedencia?.toLowerCase().includes('proveedor') || rawProveedor
                ? ('Proveedor externo' as const)
                : ('Bodega FCS' as const),
            detalleProcedencia: rawProcedencia || rawProveedor || bodegaNormalizada,
            responsableAsignado: rawResponsable || undefined,
            marca: rawMarca || prodCatalogo.marca || undefined,
            modelo: rawModelo || prodCatalogo.modelo || undefined,
            series: numerosSerieParsed.length > 0 ? numerosSerieParsed : undefined,
            lote: rawLote || undefined,
            fechaCaducidad: rawFechaCaducidad || undefined,
            tipoPresentacion: rawPresentacion || prodCatalogo.presentacion || undefined,
            cantidadCajas: rawCantidadCajas ? parseInt(String(rawCantidadCajas), 10) : undefined,
            unidadesPorCaja: rawUnidadesPorCaja ? parseInt(String(rawUnidadesPorCaja), 10) : undefined,
            unidadesSueltas: rawUnidadesSueltas ? parseInt(String(rawUnidadesSueltas), 10) : undefined,
            stockMinimo: rawStockMinimo ? parseInt(String(rawStockMinimo), 10) : undefined,
            observaciones: rawObs || (rawRefDoc ? `Ref: ${rawRefDoc}` : undefined),
            usuarioRegistro: 'Carga Masiva Excel',
          }
        : undefined;

    resultados.push({
      filaExcel,
      datosCrudos: row,
      idProductoOCodigoInput: rawCode,
      productoId: prodCatalogo?.id,
      productoCodigo: prodCatalogo?.codigoOriginal || prodCatalogo?.idCvp,
      productoNombre: prodCatalogo?.nombreEstandarizado || rawCode || 'Producto no identificado',
      cantidad: isNaN(cantidad) ? 0 : cantidad,
      fechaIngreso: fechaIngresoFinal,
      ubicacionMaestra: bodegaNormalizada || rawUbicacionMaestra,
      ubicacionInterna: rawUbicacionInterna,
      tipoProducto,
      procedencia: rawProcedencia,
      proveedorNombre: rawProveedor,
      marca: rawMarca || prodCatalogo?.marca,
      modelo: rawModelo || prodCatalogo?.modelo,
      responsableAsignado: rawResponsable,
      numerosSerie: numerosSerieParsed,
      lote: rawLote,
      fechaCaducidad: rawFechaCaducidad,
      tipoPresentacion: rawPresentacion || prodCatalogo?.presentacion,
      cantidadCajas: rawCantidadCajas ? parseInt(String(rawCantidadCajas), 10) : undefined,
      unidadesPorCaja: rawUnidadesPorCaja ? parseInt(String(rawUnidadesPorCaja), 10) : undefined,
      unidadesSueltas: rawUnidadesSueltas ? parseInt(String(rawUnidadesSueltas), 10) : undefined,
      stockMinimo: rawStockMinimo ? parseInt(String(rawStockMinimo), 10) : undefined,
      referenciaDocumental: rawRefDoc,
      observaciones: rawObs,
      estadoFila,
      errores,
      advertencias,
      seleccionada,
      dto,
    });
  });

  return resultados;
}

/**
 * 3. Descarga un reporte Excel de errores para las filas con fallas
 */
export function generarReporteErroresExcel(filas: FilaCargaMasivaInventario[]): void {
  const filasConError = filas.filter((f) => f.estadoFila === 'Con error' || f.errores.length > 0);

  if (filasConError.length === 0) return;

  const datosReporte = filasConError.map((f) => ({
    'Fila Excel': f.filaExcel,
    'ID / Código Producto': f.idProductoOCodigoInput,
    'Producto Identificado': f.productoNombre,
    'Cantidad': f.cantidad,
    'Ubicación Maestra': f.ubicacionMaestra,
    'Ubicación Interna': f.ubicacionInterna,
    'Estado Fila': f.estadoFila,
    'Detalle de Errores': f.errores.join(' | '),
  }));

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(datosReporte);
  worksheet['!cols'] = [
    { wch: 10 },
    { wch: 22 },
    { wch: 35 },
    { wch: 10 },
    { wch: 30 },
    { wch: 25 },
    { wch: 16 },
    { wch: 65 },
  ];

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte de Errores');
  descargarLibroExcel(workbook, 'SIIL_Reporte_Errores_Carga_Masiva_Inventario.xlsx');
}
