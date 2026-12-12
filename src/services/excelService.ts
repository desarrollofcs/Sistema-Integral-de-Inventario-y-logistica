/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import {
  ProductoCatalogo,
  ResumenImportacionExcel,
  ErrorFilaExcel,
  RegistroDuplicadoImportacion,
  RegistroIncompletoImportacion,
  EstadoProducto,
  ItemImportacionCorroboracion,
} from '../types/catalogo';
import { normalizarTexto } from '../utils/catalogoIdGenerator';

/**
 * Normaliza nombres de encabezados para mapeo flexible
 */
function normalizeHeader(header: string): string {
  return header
    .toString()
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]/g, '_');
}

/**
 * Mapeo inteligente de encabezados de columnas de Excel
 */
function mapHeaderToField(header: string): keyof ProductoCatalogo | 'variante_nombre' | 'variante_codigo' | 'variante_sku' | null {
  const h = normalizeHeader(header);

  // Producto estandarizado / Nombre
  if (h === 'PRODUCTO_ESTANDARIZADO' || h === 'PRODUCTO' || h.includes('NOMBRE') || h.includes('DESCRIPCION_CORTA') || h === 'DENOMINACION') return 'nombreEstandarizado';
  // ID_Producto institucional (ej. SIIL-P0001 o SIIL-P0001-V2)
  if (h === 'ID_PRODUCTO' || h === 'ID_PROD' || (h.includes('PRODUCTO') && h.includes('ID') && !h.includes('CVP'))) return 'codigoOriginal';
  // ID_CVP oficial (ej. SIIL-CVP-0001)
  if (h === 'ID_CVP' || h.includes('CVP') || h === 'CLAVE_CVP') return 'id';

  if (h === 'ID' || h === 'IDENTIFICADOR') return 'id';
  if (h.includes('CODIGO_ORIGINAL') || h === 'CODIGO' || h === 'CLAVE' || h === 'CVE_PROD' || h === 'CODIGO_PRODUCTO') return 'codigoOriginal';
  if (h.includes('SUBCATEGORIA') || h.includes('SUB_CATEGORIA')) return 'subcategoria';
  if (h.includes('CATEGORIA')) return 'categoria';
  if (h.includes('FAMILIA')) return 'familia';
  if (h.includes('TIPO_PRODUCTO') || h.includes('TIPO_BIEN') || h === 'TIPO') return 'tipoProducto';
  if (h.includes('CONTROL') || h.includes('TIPO_CONTROL')) return 'tipoControl';
  if (h.includes('MARCA') || h.includes('FABRICANTE')) return 'marca';
  if (h === 'MODELO_VERSION' || h.includes('MODELO') || h.includes('VERSION')) return 'modelo';
  if (h.includes('UNIDAD_BASE') || h.includes('UNIDAD') || h.includes('U_M') || h === 'UDM') return 'unidadMedida';
  if (h.includes('PRESENTACION') || h.includes('EMPAQUE')) return 'presentacion';
  if (h.includes('REGISTRO') || h.includes('SANITARIO') || h === 'REGISTRO_SANITARIO') return 'registroSanitario';
  if (h === 'N_S' || h === 'NS' || h.includes('SERIE')) return 'numeroSerie';
  if (h.includes('ESTADO') || h.includes('STATUS')) return 'estado';
  if (h.includes('DESCRIPCION') || h.includes('DETALLE') || h.includes('ESPECIFICACION')) return 'descripcion';
  if (h.includes('OBSERVACION') || h.includes('NOTAS') || h.includes('COMENTARIOS')) return 'observaciones';
  if (h.includes('MODELO') || h.includes('VERSION') || h === 'MODELO_VERSION') return 'modelo';
  if (h.includes('UNIDAD') || h.includes('U_M') || h === 'UDM' || h === 'UNIDAD_BASE') return 'unidadMedida';
  if (h.includes('PRESENTACION') || h.includes('EMPAQUE')) return 'presentacion';
  if (h.includes('REGISTRO') || h.includes('SANITARIO') || h === 'REGISTRO_SANITARIO') return 'registroSanitario';
  if (h === 'N_S' || h === 'NS' || h.includes('SERIE')) return 'numeroSerie';
  if (h.includes('ESTADO') || h.includes('STATUS')) return 'estado';
  if (h.includes('DESCRIPCION') || h.includes('DETALLE') || h.includes('ESPECIFICACION')) return 'descripcion';
  if (h.includes('OBSERVACION') || h.includes('NOTAS') || h.includes('COMENTARIOS')) return 'observaciones';

  // Detección de variantes
  if (h.includes('VARIANTE') && h.includes('CODIGO')) return 'variante_codigo';
  if (h.includes('VARIANTE') && (h.includes('NOMBRE') || h.includes('DESC'))) return 'variante_nombre';
  if (h.includes('SKU')) return 'variante_sku';

  return null;
}

/**
 * Analiza un archivo Excel completo (todas las hojas)
 * Bloquea estrictamente sobrescrituras y separa:
 * - Nuevos válidos
 * - Duplicados omitidos (con motivo)
 * - Incompletos
 * - Rechazados
 */
/**
 * Obtiene el número correlativo máximo actual de IDs institucionales
 */
export function obtenerMaximosConsecutivos(existingCatalog: ProductoCatalogo[] = []): {
  maxCvpNum: number;
  maxProdNum: number;
} {
  let maxCvpNum = 0;
  let maxProdNum = 0;

  existingCatalog.forEach((p) => {
    const examinarTexto = (texto?: string) => {
      if (!texto) return;
      const cvpMatch = texto.match(/SIIL[-_]CVP[-_](\d+)/i) || texto.match(/SIL[-_]CVP[-_](\d+)/i);
      if (cvpMatch) {
        const val = parseInt(cvpMatch[1], 10);
        if (!isNaN(val) && val > maxCvpNum) maxCvpNum = val;
      }
      const prodMatch = texto.match(/SIIL[-_]P(\d+)/i);
      if (prodMatch) {
        const val = parseInt(prodMatch[1], 10);
        if (!isNaN(val) && val > maxProdNum) maxProdNum = val;
      }
    };

    examinarTexto(p.id);
    examinarTexto(p.codigoOriginal);
    examinarTexto(p.idCvpPrincipal);
    (p.variantes || []).forEach((v) => {
      examinarTexto(v.id);
      examinarTexto(v.codigoVariante);
    });
  });

  // Si no se han asignado claves CVP aún, tomamos la cuenta de productos base (ej. 44)
  if (maxCvpNum === 0 && maxProdNum > 0) {
    maxCvpNum = maxProdNum;
  }
  if (maxProdNum === 0 && existingCatalog.length > 0) {
    maxProdNum = existingCatalog.length;
  }

  return { maxCvpNum, maxProdNum };
}

/**
 * Función robusta para descarga de archivos Excel en navegadores/iframes
 * usando Blob y URL.createObjectURL para garantizar la compatibilidad
 */
export function descargarLibroExcel(workbook: XLSX.WorkBook, nombreArchivo: string): void {
  try {
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
    });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }, 400);
  } catch (error) {
    console.warn('Fallback a XLSX.writeFile tras error en Blob:', error);
    XLSX.writeFile(workbook, nombreArchivo);
  }
}

/**
 * Descarga la plantilla oficial en Excel (.xlsx) con todos los campos requeridos,
 * ejemplos claros de producto nuevo vs cambio de versión (ej. v1 a v2), e instrucciones de IDs.
 */
export function descargarPlantillaExcel(
  nombreArchivo = 'SIIL_Plantilla_Oficial_Catalogo_Maestro.xlsx'
): void {
  const workbook = XLSX.utils.book_new();

  // 1. Hoja principal — nombre fijo que el lector busca primero
  const HOJA_DATOS = 'Catálogo Maestro';

  const filasEjemplo = [
    {
      'Producto_Estandarizado': 'MIDO | Módulo',
      'Tipo_Producto': 'Activo',
      'Categoria': 'Equipamiento y Sistemas MIDO',
      'Subcategoria': 'Sistema MIDO compuesto',
      'Familia': 'Diagnóstico Integral MIDO',
      'Tipo_Control': 'Serie Individual',
      'Marca': 'MIDO',
      'Modelo_Version': 'Módulo metálico v2',
      'Unidad_Medida': 'Módulo',
      'Presentacion': 'Individual completa',
      'Registro_Sanitario': 'N/A',
      'Descripcion': 'Módulo integral metálico rodable MIDO Versión 2 con conectividad y chasis reforzado.',
      'Observaciones': 'Ejemplo: Cambio de versión (v1 a v2).',
    },
    {
      'Producto_Estandarizado': 'Electrocardiógrafo Portátil 12 Derivaciones',
      'Tipo_Producto': 'Activo',
      'Categoria': 'Equipamiento Médico',
      'Subcategoria': 'Equipo médico',
      'Familia': 'Diagnóstico Cardiovascular',
      'Tipo_Control': 'Serie Individual',
      'Marca': 'Contec',
      'Modelo_Version': 'ECG-1200G',
      'Unidad_Medida': 'Equipo',
      'Presentacion': 'Maletín individual',
      'Registro_Sanitario': 'SSA-0489-E2024',
      'Descripcion': 'Equipo digital de electrocardiografía de 12 canales simultáneos con pantalla táctil e impresora térmica.',
      'Observaciones': 'Ejemplo: Producto nuevo.',
    },
    {
      'Producto_Estandarizado': 'Lancetas de seguridad retráctiles 28G',
      'Tipo_Producto': 'Insumo',
      'Categoria': 'Consumibles de Diagnóstico',
      'Subcategoria': 'Consumible médico',
      'Familia': 'Monitoreo Glucosa',
      'Tipo_Control': 'Lote y Caducidad',
      'Marca': 'FreeStyle',
      'Modelo_Version': 'Optium Safety 28G',
      'Unidad_Medida': 'Caja',
      'Presentacion': 'Caja con 100',
      'Registro_Sanitario': 'SSA-0198-R2023',
      'Descripcion': 'Lancetas estériles retráctiles automáticas de un solo uso para toma capilar en tamizaje institucional.',
      'Observaciones': 'Ejemplo: Insumo con control de lote y caducidad.',
    },
  ];

  const wsPlantilla = XLSX.utils.json_to_sheet(filasEjemplo);

  wsPlantilla['!cols'] = [
    { wch: 40 }, // Producto_Estandarizado
    { wch: 14 }, // Tipo_Producto
    { wch: 30 }, // Categoria
    { wch: 26 }, // Subcategoria
    { wch: 26 }, // Familia
    { wch: 18 }, // Tipo_Control
    { wch: 18 }, // Marca
    { wch: 25 }, // Modelo_Version
    { wch: 15 }, // Unidad_Medida
    { wch: 22 }, // Presentacion
    { wch: 20 }, // Registro_Sanitario
    { wch: 45 }, // Descripcion
    { wch: 45 }, // Observaciones
  ];

  XLSX.utils.book_append_sheet(workbook, wsPlantilla, HOJA_DATOS);

  // 2. Hoja de Instrucciones
  const filasInstrucciones = [
    { 'Campo': 'Producto_Estandarizado', 'Obligatorio': 'SÍ', 'Descripción': 'Nombre oficial del producto o insumo sin abreviaturas ambiguas.' },
    { 'Campo': 'Tipo_Producto', 'Obligatorio': 'SÍ', 'Descripción': '"Activo" (equipamiento físico) o "Insumo" (consumible médico).' },
    { 'Campo': 'Categoria', 'Obligatorio': 'SÍ', 'Descripción': 'Grupo operativo: Equipamiento y Sistemas MIDO, Equipamiento Médico, Consumibles, etc.' },
    { 'Campo': 'Subcategoria', 'Obligatorio': 'SÍ', 'Descripción': 'Subgrupo: Sistema MIDO compuesto, Equipo médico, Consumible médico, etc.' },
    { 'Campo': 'Familia', 'Obligatorio': 'SÍ', 'Descripción': 'Familia funcional: Diagnóstico Integral MIDO, Monitoreo Glucosa, etc.' },
    { 'Campo': 'Tipo_Control', 'Obligatorio': 'SÍ', 'Descripción': '"Serie Individual" para activos con número de serie o "Lote y Caducidad" para insumos.' },
    { 'Campo': 'Marca', 'Obligatorio': 'SÍ', 'Descripción': 'Marca del fabricante (ej. MIDO, Contec, FreeStyle).' },
    { 'Campo': 'Modelo_Version', 'Obligatorio': 'SÍ', 'Descripción': 'Modelo o versión del producto (ej. ECG-1200G, Módulo metálico v2).' },
    { 'Campo': 'Unidad_Medida', 'Obligatorio': 'SÍ', 'Descripción': 'Unidad base: Módulo, Pieza, Equipo, Caja, Frasco, Bolsa.' },
    { 'Campo': 'Presentacion', 'Obligatorio': 'SÍ', 'Descripción': 'Formato de empaque: Individual completa, Caja con 100, Frasco con 50.' },
    { 'Campo': 'Registro_Sanitario', 'Obligatorio': 'Opcional', 'Descripción': 'Número de registro sanitario o "N/A" si no aplica.' },
    { 'Campo': 'Descripcion', 'Obligatorio': 'SÍ', 'Descripción': 'Descripción técnica detallada del producto.' },
    { 'Campo': 'Observaciones', 'Obligatorio': 'Opcional', 'Descripción': 'Notas adicionales o contexto de la carga.' },
    { 'Campo': '—', 'Obligatorio': '—', 'Descripción': 'Los IDs (ID_CVP e ID_Producto) se asignan automáticamente por SIIL al cargar el archivo. No es necesario incluirlos.' },
    { 'Campo': '—', 'Obligatorio': '—', 'Descripción': 'SIIL lee los datos de la hoja "Catálogo Maestro". Asegúrese de no renombrarla.' },
  ];

  const wsInstrucciones = XLSX.utils.json_to_sheet(filasInstrucciones);
  wsInstrucciones['!cols'] = [{ wch: 24 }, { wch: 12 }, { wch: 80 }];
  XLSX.utils.book_append_sheet(workbook, wsInstrucciones, 'Instrucciones y Reglas de IDs');

  descargarLibroExcel(workbook, nombreArchivo);
}

/**
 * Analiza un archivo Excel completo (todas las hojas)
 * Bloquea estrictamente sobrescrituras y separa:
 * - Nuevos válidos
 * - Nuevas versiones (ej. v1 a v2 con ID_Producto diferenciado)
 * - Duplicados omitidos (con motivo)
 * - Incompletos
 * Retorna además la lista detallada para la pantalla de corroboración.
 */
export function parseExcelFile(
  fileBuffer: ArrayBuffer,
  fileName: string,
  existingCatalog: ProductoCatalogo[] = []
): {
  resumen: ResumenImportacionExcel;
  productosImportados: ProductoCatalogo[];
  itemsCorroboracion: ItemImportacionCorroboracion[];
} {
  const workbook = XLSX.read(fileBuffer, { type: 'array' });

  const hojasDetectadas: {
    nombre: string;
    totalFilas: number;
    encabezados: string[];
  }[] = [];

  const erroresPorFila: ErrorFilaExcel[] = [];
  const listaDuplicados: RegistroDuplicadoImportacion[] = [];
  const listaIncompletos: RegistroIncompletoImportacion[] = [];
  const productosNuevosValidos: ProductoCatalogo[] = [];
  const itemsCorroboracion: ItemImportacionCorroboracion[] = [];

  // Calcular correlativos iniciales
  const { maxCvpNum: initialMaxCvp, maxProdNum: initialMaxProd } = obtenerMaximosConsecutivos(existingCatalog);
  let currentCvpConsecutivo = initialMaxCvp;
  let currentProdConsecutivo = initialMaxProd;

  // Índices de catálogo existente para detección precisa
  const existingIds = new Set<string>();
  const existingCodes = new Set<string>();
  const existingProductsByName = new Map<string, ProductoCatalogo>();
  const existingProductsByCode = new Map<string, ProductoCatalogo>();

  existingCatalog.forEach((p) => {
    if (p.id) {
      existingIds.add(p.id.toUpperCase());
    }
    if (p.codigoOriginal) {
      existingCodes.add(p.codigoOriginal.toUpperCase());
      existingProductsByCode.set(p.codigoOriginal.toUpperCase(), p);
    }
    if (p.idCvpPrincipal) {
      existingIds.add(p.idCvpPrincipal.toUpperCase());
    }
    if (p.nombreEstandarizado) {
      existingProductsByName.set(normalizarTexto(p.nombreEstandarizado), p);
    }
  });

  // Conjuntos para evitar duplicados internos dentro del mismo archivo importado
  const seenFileIds = new Set<string>();
  const seenFileCodes = new Set<string>();
  const seenFileComposites = new Set<string>();

  let totalFilasGeneral = 0;
  let pendientesDefinicionCount = 0;
  let variantesCount = 0;
  let rechazadosCount = 0;
  let globalItemIndex = 1;

  // Priorizar la hoja "Catálogo Maestro" si existe; si no, procesar todas las hojas de datos
  const HOJA_PRINCIPAL = 'Catálogo Maestro';
  const hojasAProcesar = workbook.SheetNames.includes(HOJA_PRINCIPAL)
    ? [HOJA_PRINCIPAL]
    : workbook.SheetNames;

  hojasAProcesar.forEach((sheetName) => {
    // Saltar hojas de instrucciones o guía
    if (sheetName.toLowerCase().includes('instruccion') || sheetName.toLowerCase().includes('guia') || sheetName.toLowerCase().includes('regla')) {
      return;
    }

    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) return;

    const rawData = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1 });
    if (!rawData || rawData.length < 2) return;

    const rawHeaders = (rawData[0] || []).map((h: any) => (h ? h.toString().trim() : ''));
    const rows = rawData.slice(1);

    hojasDetectadas.push({
      nombre: sheetName,
      totalFilas: rows.length,
      encabezados: rawHeaders,
    });

    totalFilasGeneral += rows.length;

    // Mapear posición de columnas
    const colIndexToField = new Map<number, string>();
    rawHeaders.forEach((header: string, index: number) => {
      const field = mapHeaderToField(header);
      if (field) {
        colIndexToField.set(index, field);
      }
    });

    rows.forEach((row, rowIdx) => {
      const filaNumero = rowIdx + 2; // base 1 + header

      // Si la fila está completamente vacía, omitir
      if (!row || row.every((cell) => cell === undefined || cell === null || cell === '')) {
        return;
      }

      const rowData: Record<string, any> = {};
      colIndexToField.forEach((field, colIdx) => {
        const val = row[colIdx];
        rowData[field] = val !== undefined && val !== null ? val.toString().trim() : '';
      });

      const nombre = (rowData.nombreEstandarizado || rowData.descripcion || '').trim();
      const idRaw = (rowData.id || '').trim();
      const codigoRaw = (rowData.codigoOriginal || '').trim();
      const modeloRaw = (rowData.modelo || '').trim();
      const marca = (rowData.marca || '').trim();
      const presentacion = (rowData.presentacion || '').trim();
      const tipoProd = (rowData.tipoProducto || '').trim();
      const categoria = (rowData.categoria || '').trim();
      const subcategoria = (rowData.subcategoria || '').trim();
      const familia = (rowData.familia || '').trim();
      const tipoControl = (rowData.tipoControl || '').trim();
      const unidadMedida = (rowData.unidadMedida || '').trim();
      const registroSanitario = rowData.registroSanitario || 'N/A';
      const descripcion = (rowData.descripcion || nombre).trim();
      const observaciones = rowData.observaciones || '';

      // Validar campos obligatorios
      const camposObligatorios: { campo: string; valor: string }[] = [
        { campo: 'Producto_Estandarizado', valor: nombre },
        { campo: 'Tipo_Producto', valor: tipoProd },
        { campo: 'Categoria', valor: categoria },
        { campo: 'Subcategoria', valor: subcategoria },
        { campo: 'Familia', valor: familia },
        { campo: 'Tipo_Control', valor: tipoControl },
        { campo: 'Marca', valor: marca },
        { campo: 'Modelo_Version', valor: modeloRaw },
        { campo: 'Unidad_Medida', valor: unidadMedida },
        { campo: 'Presentacion', valor: presentacion },
        { campo: 'Descripcion', valor: descripcion },
      ];
      const camposFaltantes = camposObligatorios.filter((c) => !c.valor).map((c) => c.campo);

      // Validación de fila sin nombre
      if (!nombre && !codigoRaw && !idRaw) {
        listaIncompletos.push({
          fila: filaNumero,
          campo: 'Nombre y Código',
          mensaje: 'Fila sin nombre ni código de identificación.',
          hoja: sheetName,
        });
        erroresPorFila.push({
          fila: filaNumero,
          campo: 'Nombre / Código',
          valor: '(Vacío)',
          mensaje: `Fila sin código ni nombre en la hoja ${sheetName}`,
          tipo: 'error',
        });
        itemsCorroboracion.push({
          indice: globalItemIndex++,
          idCvp: '—',
          idProducto: '—',
          nombreEstandarizado: '(Fila vacía o sin identificar)',
          tipoProducto: tipoProd,
          categoria,
          subcategoria,
          marca,
          modelo: modeloRaw,
          unidadMedida,
          presentacion,
          tipoRegistro: 'incompleto',
          motivoRegistro: 'Fila descartada: carece de nombre y código.',
          esValido: false,
          seleccionado: false,
        });
        return;
      }

      if (!nombre) {
        listaIncompletos.push({
          fila: filaNumero,
          campo: 'Nombre Estandarizado',
          mensaje: 'Falta la denominación del producto.',
          hoja: sheetName,
        });
        erroresPorFila.push({
          fila: filaNumero,
          campo: 'Nombre Estandarizado',
          valor: '(Vacío)',
          mensaje: `Fila sin nombre de producto en hoja ${sheetName}`,
          tipo: 'error',
        });
        itemsCorroboracion.push({
          indice: globalItemIndex++,
          idCvp: '—',
          idProducto: codigoRaw || '—',
          nombreEstandarizado: '(Nombre ausente)',
          tipoProducto: tipoProd,
          categoria,
          subcategoria,
          marca,
          modelo: modeloRaw,
          unidadMedida,
          presentacion,
          tipoRegistro: 'incompleto',
          motivoRegistro: 'Falta la denominación del producto o insumo.',
          esValido: false,
          seleccionado: false,
        });
        return;
      }

      // Validar campos obligatorios faltantes (el nombre ya fue validado arriba)
      if (camposFaltantes.length > 0 && camposFaltantes[0] !== 'Producto_Estandarizado') {
        listaIncompletos.push({
          fila: filaNumero,
          campo: camposFaltantes.join(', '),
          mensaje: `Faltan ${camposFaltantes.length} campo(s) obligatorio(s): ${camposFaltantes.join(', ')}.`,
          hoja: sheetName,
        });
        itemsCorroboracion.push({
          indice: globalItemIndex++,
          idCvp: '—',
          idProducto: codigoRaw || '—',
          nombreEstandarizado: nombre,
          tipoProducto: tipoProd || 'Sin definir',
          categoria: categoria || 'Sin definir',
          subcategoria: subcategoria || 'Sin definir',
          familia: familia || 'Sin definir',
          tipoControl: tipoControl || 'Sin definir',
          marca: marca || 'Sin definir',
          modelo: modeloRaw || 'Sin definir',
          unidadMedida: unidadMedida || 'Sin definir',
          presentacion: presentacion || 'Sin definir',
          registroSanitario,
          descripcion,
          observaciones,
          tipoRegistro: 'observacion',
          motivoRegistro: `Campos faltantes: ${camposFaltantes.join(', ')}. Complete estos datos en la plantilla y vuelva a cargar.`,
          esValido: false,
          seleccionado: false,
        });
        return;
      }

      // Detectar si el producto corresponde a una versión (ejemplo Versión 1 a Versión 2)
      const nombreNorm = normalizarTexto(nombre);
      const existingByName = existingProductsByName.get(nombreNorm);
      const isExplicitVersionCode = /[-_]V\d+/i.test(codigoRaw);
      const isVersionInModel = /v(?:ersi[oó]n|\.?)\s*([2-9]|\d{2})/i.test(modeloRaw) || /v\d+/i.test(modeloRaw);

      let tipoRegistro: 'nuevo' | 'nueva_version' | 'observacion' = 'nuevo';
      let motivoRegistro = 'Nuevo producto o insumo no registrado previamente.';
      let finalCodigo = codigoRaw;
      let productoBaseId: string | undefined = undefined;

      if (isExplicitVersionCode) {
        // Trae explícitamente sufijo de versión (ej. SIIL-P0001-V2)
        tipoRegistro = 'nueva_version';
        const baseMatch = codigoRaw.match(/^(SIIL[-_]P\d+)[-_]V/i);
        productoBaseId = baseMatch ? baseMatch[1].toUpperCase() : (existingByName?.codigoOriginal || existingByName?.id);
        motivoRegistro = `Nueva versión registrada para el producto base ${productoBaseId || nombre}. Permite trazabilidad histórica sin sobrescritura.`;
      } else if (existingByName) {
        // Mismo nombre que un producto existente
        const baseCode = existingByName.codigoOriginal || existingByName.id;
        productoBaseId = baseCode;

        // Si el modelo indica una versión nueva o si es un registro intencional de versión
        if (isVersionInModel || (codigoRaw && codigoRaw.toUpperCase() !== baseCode.toUpperCase())) {
          tipoRegistro = 'nueva_version';
          finalCodigo = codigoRaw || `${baseCode}-V2`;
          motivoRegistro = `Cambio de versión detectado para ${existingByName.nombreEstandarizado} (Versión 1: ${baseCode} -> Versión 2: ${finalCodigo}).`;
        } else if (codigoRaw && codigoRaw.toUpperCase() === baseCode.toUpperCase()) {
          // El código es idéntico al existente y no especifica versión
          tipoRegistro = 'nueva_version';
          finalCodigo = `${baseCode}-V2`;
          motivoRegistro = `Coincide con ${baseCode} (${existingByName.nombreEstandarizado}). Se asigna automáticamente como Versión 2 (${finalCodigo}) para conservar el histórico.`;
        } else {
          // No trae código pero coincide el nombre
          tipoRegistro = 'nueva_version';
          finalCodigo = `${baseCode}-V2`;
          motivoRegistro = `Nueva versión detectada para ${existingByName.nombreEstandarizado} (Asignado: ${finalCodigo}).`;
        }
      } else if (codigoRaw && existingCodes.has(codigoRaw.toUpperCase())) {
        // Código existente pero nombre modificado
        tipoRegistro = 'nueva_version';
        productoBaseId = codigoRaw.toUpperCase();
        finalCodigo = `${codigoRaw.toUpperCase()}-V2`;
        motivoRegistro = `Código base ${codigoRaw} existente. Se genera versión 2 (${finalCodigo}) para ${nombre}.`;
      } else {
        // Producto completamente nuevo
        tipoRegistro = 'nuevo';
        if (!finalCodigo) {
          currentProdConsecutivo++;
          finalCodigo = `SIIL-P${String(currentProdConsecutivo).padStart(4, '0')}`;
        }
        motivoRegistro = `Nuevo producto/insumo registrado con clave asignada ${finalCodigo}.`;
      }

      // Asignar ID_CVP consecutivo garantizado (SIIL-CVP-XXXX)
      currentCvpConsecutivo++;
      const finalIdCvp = `SIIL-CVP-${String(currentCvpConsecutivo).padStart(4, '0')}`;

      // Determinar estado de catalogación
      let estado: EstadoProducto = 'Activo';
      const rawEstado = (rowData.estado || '').toUpperCase();
      if (rawEstado.includes('INACTIVO') || rawEstado === 'BAJA') {
        estado = 'Inactivo';
      } else if (rawEstado.includes('PENDIENTE') || rawEstado.includes('DEFINICION')) {
        estado = 'Pendiente de Definición';
        pendientesDefinicionCount++;
      }

      const compositeKey = `${normalizarTexto(nombre)}|${normalizarTexto(marca)}|${normalizarTexto(modeloRaw)}|${normalizarTexto(presentacion)}|${finalCodigo}`;

      // Si se detecta repetición idéntica en el mismo archivo
      if (seenFileCodes.has(finalCodigo.toUpperCase()) || seenFileComposites.has(compositeKey)) {
        listaDuplicados.push({
          fila: filaNumero,
          codigo: finalCodigo,
          nombre,
          motivo: `Registro duplicado en la fila ${filaNumero} del mismo archivo Excel.`,
          hoja: sheetName,
        });
        itemsCorroboracion.push({
          indice: globalItemIndex++,
          idCvp: finalIdCvp,
          idProducto: finalCodigo,
          nombreEstandarizado: nombre,
          tipoProducto: tipoProd,
          categoria,
          subcategoria,
          marca,
          modelo: modeloRaw,
          unidadMedida,
          presentacion,
          registroSanitario,
          descripcion,
          observaciones,
          tipoRegistro: 'observacion',
          motivoRegistro: 'Fila duplicada dentro del mismo archivo Excel.',
          esValido: false,
          seleccionado: false,
          productoBaseId,
        });
        return;
      }

      seenFileCodes.add(finalCodigo.toUpperCase());
      seenFileIds.add(finalIdCvp.toUpperCase());
      seenFileComposites.add(compositeKey);

      const nuevoProducto: ProductoCatalogo = {
        id: finalIdCvp,
        idCvp: finalIdCvp,
        idProducto: finalCodigo,
        codigoOriginal: finalCodigo,
        idCvpPrincipal: finalIdCvp,
        nombreEstandarizado: nombre,
        categoria,
        subcategoria,
        familia: familia || 'Equipamiento SIIL',
        tipoProducto: tipoProd || 'Insumo',
        tipoControl: tipoControl || (tipoProd === 'Activo' ? 'Serie Individual' : 'Lote y Caducidad'),
        marca: marca || 'Genérico',
        modelo: modeloRaw || 'Estándar',
        unidadMedida: unidadMedida || 'Pieza',
        presentacion: presentacion || 'Individual',
        registroSanitario,
        estado,
        descripcion,
        observaciones: observaciones || `Importado desde archivo "${fileName}", hoja "${sheetName}", fila ${filaNumero}.`,
        fechaCreacion: new Date().toISOString().split('T')[0],
        fechaActualizacion: new Date().toISOString().split('T')[0],
        origenArchivo: fileName,
        hojaOrigen: sheetName,
        variantes: [],
        dependenciasInventario: [],
        dependenciasSolicitudes: 0,
      };

      if (rowData.variante_nombre || rowData.variante_codigo) {
        nuevoProducto.variantes.push({
          id: `${finalIdCvp}-VAR1`,
          codigoVariante: rowData.variante_codigo || `${finalIdCvp}-VAR1`,
          nombreVariante: rowData.variante_nombre || presentacion,
          sku: rowData.variante_sku || '',
          unidad: nuevoProducto.unidadMedida,
          presentacion: nuevoProducto.presentacion,
          caracteristicas: [],
          estado: 'Activa',
        });
        variantesCount++;
      }

      productosNuevosValidos.push(nuevoProducto);

      // Agregar a lista de corroboración
      itemsCorroboracion.push({
        indice: globalItemIndex++,
        idCvp: finalIdCvp,
        idProducto: finalCodigo,
        nombreEstandarizado: nombre,
        tipoProducto: tipoProd,
        categoria,
        subcategoria,
        familia: nuevoProducto.familia,
        tipoControl: nuevoProducto.tipoControl,
        marca: nuevoProducto.marca,
        modelo: nuevoProducto.modelo,
        unidadMedida: nuevoProducto.unidadMedida,
        presentacion: nuevoProducto.presentacion,
        registroSanitario,
        descripcion,
        observaciones,
        tipoRegistro,
        motivoRegistro,
        esValido: true,
        seleccionado: true,
        productoBaseId,
      });
    });
  });

  const resumen: ResumenImportacionExcel = {
    nombreArchivo: fileName,
    hojasDetectadas,
    totalFilas: totalFilasGeneral,
    registrosValidos: productosNuevosValidos.length,
    registrosPendientes: pendientesDefinicionCount,
    registrosIncompletos: listaIncompletos.length,
    posiblesDuplicados: listaDuplicados.length,
    registrosRechazados: rechazadosCount,
    variantesDetectadas: variantesCount,
    erroresPorFila,
    listaDuplicados,
    listaIncompletos,
    fechaImportacion: new Date().toISOString(),
  };

  return { resumen, productosImportados: productosNuevosValidos, itemsCorroboracion };
}

/**
 * Exporta el catálogo a un archivo Excel compatible con la estructura institucional
 * Aplica consistentemente:
 * - ID_Producto: identificador del producto maestro.
 * - ID_CVP o codigoVariante: identificador único de cada variante comercial.
 * - Una variante nunca reutiliza el ID del producto maestro.
 */
export function exportCatalogToExcel(
  productos: ProductoCatalogo[],
  nombreArchivo = 'SIIL_Catalogo_Maestro_Productos_v.sep2026.xlsx'
): void {
  // 1. Hoja Matriz Oficial CVP (ID_CVP, ID_Producto, Marca, Modelo_Versión, etc.)
  const rowsCvp: Record<string, string | number>[] = [];

  productos.forEach((p) => {
    // Determinar ID_CVP e ID_Producto oficiales
    const cvpId = p.idCvp || p.idCvpPrincipal || (p.id.startsWith('SIIL-P') && !p.id.includes('-000') ? p.id : (p.codigoOriginal || p.id));
    const prodId = p.idProducto || p.id;

    if (p.variantes && p.variantes.length > 0) {
      p.variantes.forEach((v) => {
        const marcaVal = v.caracteristicas?.find((c) => c.clave.toLowerCase() === 'marca')?.valor || p.marca;
        const modeloVal = v.caracteristicas?.find((c) => c.clave.toLowerCase() === 'modelo' || c.clave.toLowerCase() === 'versión')?.valor || v.nombreVariante || p.modelo;

        rowsCvp.push({
          'ID_CVP': cvpId,
          'ID_Producto': v.codigoVariante || v.id || prodId,
          'Marca': marcaVal,
          'Modelo_Versión': modeloVal,
          'Unidad_Base': v.unidad || p.unidadMedida,
          'Presentación': v.presentacion || p.presentacion,
          'Registro_Sanitario': v.registroSanitario || p.registroSanitario || 'N/A',
          'Documento / Factura': v.documentoFactura || '',
          'Observaciones': v.observaciones || p.observaciones,
          'Evidencia en Imagen': v.evidenciaImagen || '',
        });
      });
    } else {
      rowsCvp.push({
        'ID_CVP': cvpId,
        'ID_Producto': prodId,
        'Marca': p.marca,
        'Modelo_Versión': p.modelo || '',
        'Unidad_Base': p.unidadMedida,
        'Presentación': p.presentacion,
        'Registro_Sanitario': p.registroSanitario || 'N/A',
        'Documento / Factura': p.documentoFactura || '',
        'Observaciones': p.observaciones,
        'Evidencia en Imagen': p.evidenciaImagen || '',
      });
    }
  });

  const worksheetCvp = XLSX.utils.json_to_sheet(rowsCvp);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheetCvp, 'Matriz Claves CVP');

  // 2. Hoja Productos Consolidados SIIL
  const resumenProductos = productos.map((p) => {
    const masterProductId = p.codigoOriginal && p.codigoOriginal.startsWith('SIIL-P')
      ? p.codigoOriginal
      : (!p.id.startsWith('SIIL-CVP') ? p.id : (p.codigoOriginal || p.id));
    const cvpId = p.id.startsWith('SIIL-CVP') || p.id.startsWith('SIL-CVP')
      ? p.id
      : (p.idCvpPrincipal || `SIIL-CVP-${p.id}`);

    return {
      'ID_Producto': masterProductId,
      'ID_CVP_Principal': cvpId,
      'Nombre_Estandarizado': p.nombreEstandarizado,
      'Categoría': p.categoria,
      'Subcategoría': p.subcategoria,
      'Familia': p.familia,
      'Tipo_Producto': p.tipoProducto,
      'Tipo_Control': p.tipoControl,
      'Marca': p.marca,
      'Modelo': p.modelo,
      'Unidad_Medida': p.unidadMedida,
      'Presentación': p.presentacion,
      'Registro_Sanitario': p.registroSanitario || 'N/A',
      'Total_Variantes': p.variantes.length,
      'Estado': p.estado,
      'Observaciones': p.observaciones,
    };
  });
  const sheetResumen = XLSX.utils.json_to_sheet(resumenProductos);
  XLSX.utils.book_append_sheet(workbook, sheetResumen, 'Productos Consolidados');

  descargarLibroExcel(workbook, nombreArchivo);
}

export const exportarCatalogoExcel = exportCatalogToExcel;

export async function procesarArchivoExcel(
  file: File,
  existingCatalog: ProductoCatalogo[] = []
): Promise<{
  resumen: ResumenImportacionExcel;
  productosImportados: ProductoCatalogo[];
  itemsCorroboracion: ItemImportacionCorroboracion[];
}> {
  const buffer = await file.arrayBuffer();
  return parseExcelFile(buffer, file.name, existingCatalog);
}

