/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useMemo } from 'react';
import { useCatalogo } from '../../../context/CatalogoContext';
import {
  procesarArchivoExcel,
  descargarPlantillaExcel,
} from '../../../services/excelService';
import {
  ResumenImportacionExcel,
  ProductoCatalogo,
  ItemImportacionCorroboracion,
} from '../../../types/catalogo';
import {
  X,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Layers,
  RefreshCw,
  ShieldCheck,
  Ban,
  Info,
  Download,
  Search,
  Edit2,
  Check,
  GitBranch,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';

interface ImportarCatalogoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ImportarCatalogoModal: React.FC<ImportarCatalogoModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { productos, importarProductos, demoRole } = useCatalogo();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);
  const [errorProceso, setErrorProceso] = useState<string | null>(null);
  const [resumen, setResumen] = useState<ResumenImportacionExcel | null>(null);
  const [itemsCorroboracion, setItemsCorroboracion] = useState<ItemImportacionCorroboracion[]>([]);
  const [productosImportados, setProductosImportados] = useState<ProductoCatalogo[]>([]);
  const [tabResumen, setTabResumen] = useState<'corroboracion' | 'kpis' | 'duplicados' | 'incompletos' | 'hojas'>('corroboracion');
  const [importacionFinalizada, setImportacionFinalizada] = useState(false);

  // Filtros en la pantalla de corroboración
  const [filtroTipoRegistro, setFiltroTipoRegistro] = useState<'todos' | 'nuevo' | 'nueva_version' | 'observacion'>('todos');
  const [busquedaCorroboracion, setBusquedaCorroboracion] = useState('');
  const [itemEnEdicion, setItemEnEdicion] = useState<ItemImportacionCorroboracion | null>(null);

  // Ítems filtrados para la pantalla de corroboración (Hook llamado incondicionalmente)
  const itemsFiltrados = useMemo(() => {
    return itemsCorroboracion.filter((item) => {
      if (filtroTipoRegistro !== 'todos' && item.tipoRegistro !== filtroTipoRegistro) {
        return false;
      }
      if (busquedaCorroboracion.trim()) {
        const q = busquedaCorroboracion.toLowerCase();
        const matchNom = item.nombreEstandarizado?.toLowerCase().includes(q) || false;
        const matchCvp = item.idCvp?.toLowerCase().includes(q) || false;
        const matchProd = item.idProducto?.toLowerCase().includes(q) || false;
        const matchMarca = item.marca?.toLowerCase().includes(q) || false;
        const matchMod = item.modelo?.toLowerCase().includes(q) || false;
        return matchNom || matchCvp || matchProd || matchMarca || matchMod;
      }
      return true;
    });
  }, [itemsCorroboracion, filtroTipoRegistro, busquedaCorroboracion]);

  const esAdmin = demoRole === 'Administrador SIIL';

  const handleDescargarPlantilla = () => {
    descargarPlantillaExcel('SIIL_Plantilla_Oficial_Catalogo_Maestro.xlsx');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await procesarArchivo(file);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await procesarArchivo(file);
  };

  const procesarArchivo = async (file: File) => {
    setArchivo(file);
    setCargando(true);
    setErrorProceso(null);
    setResumen(null);
    setItemsCorroboracion([]);
    setProductosImportados([]);
    setImportacionFinalizada(false);
    setItemEnEdicion(null);

    try {
      const res = await procesarArchivoExcel(file, productos);
      setResumen(res.resumen);
      setItemsCorroboracion(res.itemsCorroboracion);
      setProductosImportados(res.productosImportados);
      setTabResumen('corroboracion');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al procesar el archivo Excel';
      setErrorProceso(msg);
    } finally {
      setCargando(false);
    }
  };

  // Toggle selección de un ítem en la pantalla de corroboración
  const toggleSeleccionItem = (indice: number) => {
    setItemsCorroboracion((prev) =>
      prev.map((item) =>
        item.indice === indice ? { ...item, seleccionado: !item.seleccionado } : item
      )
    );
  };

  // Seleccionar / Deseleccionar todos los ítems válidos
  const toggleSeleccionarTodosValidos = (seleccionar: boolean) => {
    setItemsCorroboracion((prev) =>
      prev.map((item) => (item.esValido ? { ...item, seleccionado: seleccionar } : item))
    );
  };

  // Guardar edición manual de un ítem
  const handleGuardarEdicion = (itemEditado: ItemImportacionCorroboracion) => {
    setItemsCorroboracion((prev) =>
      prev.map((it) => (it.indice === itemEditado.indice ? itemEditado : it))
    );
    setItemEnEdicion(null);
  };

  // Contadores de estado
  const totalValidos = itemsCorroboracion.filter((i) => i.esValido).length;
  const totalSeleccionados = itemsCorroboracion.filter((i) => i.seleccionado).length;
  const countNuevos = itemsCorroboracion.filter((i) => i.tipoRegistro === 'nuevo').length;
  const countVersiones = itemsCorroboracion.filter((i) => i.tipoRegistro === 'nueva_version').length;
  const countObservaciones = itemsCorroboracion.filter((i) => i.tipoRegistro === 'observacion').length;

  const handleConfirmarImportacion = () => {
    if (!esAdmin) return;
    if (!resumen) return;

    // Convertir los ítems seleccionados y validados a ProductoCatalogo
    const seleccionados = itemsCorroboracion.filter((it) => it.seleccionado && it.esValido);
    if (seleccionados.length === 0) return;

    const productosAIncorporar: ProductoCatalogo[] = seleccionados.map((it) => ({
      id: it.idCvp,
      idCvp: it.idCvp,
      idProducto: it.idProducto,
      codigoOriginal: it.idProducto,
      idCvpPrincipal: it.idCvp,
      nombreEstandarizado: it.nombreEstandarizado,
      tipoProducto: it.tipoProducto || 'Insumo',
      categoria: it.categoria || 'Equipamiento SIIL',
      subcategoria: it.subcategoria || 'General',
      familia: it.familia || 'Equipamiento SIIL',
      tipoControl: it.tipoControl || (it.tipoProducto === 'Activo' ? 'Serie Individual' : 'Lote y Caducidad'),
      marca: it.marca,
      modelo: it.modelo || 'Estándar',
      unidadMedida: it.unidadMedida || 'Pieza',
      presentacion: it.presentacion || 'Individual',
      registroSanitario: it.registroSanitario || 'N/A',
      estado: 'Activo',
      descripcion: it.descripcion || it.nombreEstandarizado,
      observaciones:
        it.observaciones ||
        `Importado desde archivo "${resumen.nombreArchivo}". Registro tipo: ${it.tipoRegistro}.`,
      fechaCreacion: new Date().toISOString().split('T')[0],
      fechaActualizacion: new Date().toISOString().split('T')[0],
      origenArchivo: resumen.nombreArchivo,
      hojaOrigen: 'Plantilla Catálogo Maestro',
      variantes: [],
      dependenciasInventario: [],
      dependenciasSolicitudes: 0,
    }));

    // Actualizar el resumen con los ítems realmente aprobados por el usuario
    const resumenActualizado: ResumenImportacionExcel = {
      ...resumen,
      registrosValidos: productosAIncorporar.length,
      diferenciasVersiones: seleccionados
        .filter((s) => s.tipoRegistro === 'nueva_version')
        .map((s) => `${s.idProducto} (${s.nombreEstandarizado}) -> CVP Consecutivo ${s.idCvp}`),
    };

    importarProductos(productosAIncorporar, resumenActualizado);
    setImportacionFinalizada(true);

    setTimeout(() => {
      onClose();
      setImportacionFinalizada(false);
      setResumen(null);
      setProductosImportados([]);
      setItemsCorroboracion([]);
      setArchivo(null);
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-150">
      <div className="relative w-full max-w-6xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header Oficial SIIL */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Importación de Catálogo Maestro por Excel
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-[#0B2340]">
                  SIIL-CVP Consecutivo
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Plantilla oficial con autoasignación consecutiva SIIL-CVP y diferenciación de versiones en ID_Producto
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDescargarPlantilla}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold transition-colors shadow-2xs cursor-pointer"
              title="Descargar plantilla oficial de Excel de apoyo para importación masiva"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" />
              <span>Plantilla de apoyo (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              title="Cerrar ventana"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Acceso y advertencia de rol */}
        {!esAdmin && (
          <div className="px-6 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Modo de consulta ({demoRole}):</strong> Puede cargar y corroborar el archivo, pero la confirmación e incorporación definitiva al Catálogo Maestro está reservada para el <strong>Administrador SIIL</strong>.
            </span>
          </div>
        )}

        {/* Cuerpo del Modal */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {importacionFinalizada ? (
            <div className="p-12 text-center flex flex-col items-center justify-center animate-in fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">¡Catálogo Consolidado Exitosamente!</h4>
              <p className="text-sm text-slate-600 max-w-lg">
                Se incorporaron <strong>{totalSeleccionados}</strong> productos e insumos al Catálogo Maestro. Se asignaron los correlativos institucionales <strong>SIIL-CVP</strong>, se mantuvieron las claves de versión en <strong>ID_Producto</strong> y se notificó al Administrador institucional.
              </p>
            </div>
          ) : (
            <>
              {/* Plantilla de apoyo oficial para importación masiva */}
              <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Download className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-emerald-950 flex items-center gap-2">
                      <span>Plantilla Oficial de Excel para Importación Masiva</span>
                      <span className="text-[10px] bg-emerald-200/80 text-emerald-900 px-2 py-0.2 rounded-full font-bold">
                        Plantilla de Apoyo
                      </span>
                    </h4>
                    <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                      Utiliza este archivo como plantilla de apoyo para estructurar altas masivas de activos, insumos consumibles y cambios de versión (v1 a v2) con las columnas requeridas (<code>ID_CVP</code>, <code>ID_Producto</code>, <code>Marca</code>, <code>Modelo_Versión</code>, <code>Unidad_Base</code>, etc.).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDescargarPlantilla}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-xs font-bold transition-all shrink-0 shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4 stroke-[2.5]" />
                  <span>Descargar Plantilla (.xlsx)</span>
                </button>
              </div>

              {/* Zona de Arrastrar y Soltar */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 sm:p-7 text-center cursor-pointer transition-all ${
                  archivo
                    ? 'border-emerald-400 bg-emerald-50/20'
                    : 'border-slate-300 hover:border-sky-500 bg-slate-50/50 hover:bg-sky-50/20'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-11 h-11 mx-auto rounded-full bg-sky-100 text-[#0B2340] flex items-center justify-center mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-800">
                  {archivo ? archivo.name : 'Arrastra aquí el archivo Excel del Catálogo Maestro'}
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xl mx-auto">
                  Formatos soportados: <code>.xlsx</code> y <code>.xls</code>. El sistema detectará las columnas requeridas, generará los correlativos <code>SIIL-CVP-XXXX</code> y habilitará la <strong>Pantalla de Corroboración</strong> previa.
                </p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs">
                    {archivo ? 'Cambiar archivo seleccionado' : 'Seleccionar archivo local'}
                  </span>
                </div>
              </div>

              {cargando && (
                <div className="p-8 text-center text-slate-600 space-y-2">
                  <RefreshCw className="w-8 h-8 text-[#0B2340] animate-spin mx-auto" />
                  <p className="text-sm font-semibold">Procesando y generando consecutivos SIIL-CVP...</p>
                  <p className="text-xs text-slate-400">Verificando versiones, insumos y preparando pantalla de corroboración</p>
                </div>
              )}

              {errorProceso && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="font-bold">Error en la lectura del archivo</p>
                    <p>{errorProceso}</p>
                  </div>
                </div>
              )}

              {/* Interfaz de Corroboración y Pestañas */}
              {resumen && !cargando && (
                <div className="space-y-3 pt-1">
                  {/* Navegación por pestañas */}
                  <div className="flex border-b border-slate-200 gap-1 overflow-x-auto">
                    <button
                      onClick={() => setTabResumen('corroboracion')}
                      className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        tabResumen === 'corroboracion'
                          ? 'border-[#0B2340] text-[#0B2340]'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#0B2340]" />
                      Corroboración de Información ({itemsCorroboracion.length})
                    </button>
                    <button
                      onClick={() => setTabResumen('kpis')}
                      className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        tabResumen === 'kpis'
                          ? 'border-[#0B2340] text-[#0B2340]'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Resumen Ejecutivo ({resumen.totalFilas})
                    </button>
                    <button
                      onClick={() => setTabResumen('duplicados')}
                      className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        tabResumen === 'duplicados'
                          ? 'border-amber-500 text-amber-700'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5 text-amber-600" />
                      Duplicados Omitidos ({resumen.posiblesDuplicados})
                    </button>
                    <button
                      onClick={() => setTabResumen('incompletos')}
                      className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        tabResumen === 'incompletos'
                          ? 'border-rose-500 text-rose-700'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      Incompletos ({resumen.registrosIncompletos})
                    </button>
                    <button
                      onClick={() => setTabResumen('hojas')}
                      className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        tabResumen === 'hojas'
                          ? 'border-[#0B2340] text-[#0B2340]'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      Hojas ({resumen.hojasDetectadas.length})
                    </button>
                  </div>

                  {/* ===================== TAB PRINCIPAL: CORROBORACIÓN DE INFORMACIÓN ===================== */}
                  {tabResumen === 'corroboracion' && (
                    <div className="space-y-3">
                      {/* Banner de Reglas de IDs */}
                      <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50/70 text-xs text-sky-950 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sky-900 flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4 text-[#0B2340]" />
                              Corroboración de IDs y Versiones antes de subir
                            </span>
                          </div>
                          <p className="text-[11px] text-sky-800 leading-relaxed">
                            <strong>1. ID_CVP Consecutivo:</strong> Se autocalcula sin saltos correlativos (ej. <code>SIIL-CVP-0045</code>, <code>SIIL-CVP-0046</code>). <br />
                            <strong>2. ID_Producto:</strong> Identifica si es un producto nuevo o un cambio de versión (ej. <code>SIIL-P0001-V2</code> para la versión 2 de MIDO | Módulo).
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold shrink-0">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-200">
                            {countNuevos} Nuevos
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-900 border border-blue-200">
                            {countVersiones} Nuevas Versiones (v2)
                          </span>
                          {countObservaciones > 0 && (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-200">
                              {countObservaciones} Observaciones
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Barra de Filtros y Búsqueda */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                          <span className="text-slate-500 font-semibold text-[11px] mr-1 flex items-center gap-1">
                            <SlidersHorizontal className="w-3.5 h-3.5" /> Filtrar:
                          </span>
                          <button
                            onClick={() => setFiltroTipoRegistro('todos')}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              filtroTipoRegistro === 'todos'
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Todos ({itemsCorroboracion.length})
                          </button>
                          <button
                            onClick={() => setFiltroTipoRegistro('nuevo')}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              filtroTipoRegistro === 'nuevo'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Nuevos ({countNuevos})
                          </button>
                          <button
                            onClick={() => setFiltroTipoRegistro('nueva_version')}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              filtroTipoRegistro === 'nueva_version'
                                ? 'bg-[#0B2340] text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Versiones v2 ({countVersiones})
                          </button>
                          {countObservaciones > 0 && (
                            <button
                              onClick={() => setFiltroTipoRegistro('observacion')}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                                filtroTipoRegistro === 'observacion'
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              Observaciones ({countObservaciones})
                            </button>
                          )}
                        </div>

                        {/* Buscador en vivo */}
                        <div className="relative w-full sm:w-64">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                          <input
                            type="text"
                            placeholder="Buscar por ID, nombre o modelo..."
                            value={busquedaCorroboracion}
                            onChange={(e) => setBusquedaCorroboracion(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#0B2340] bg-white"
                          />
                        </div>
                      </div>

                      {/* Selector masivo */}
                      <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleSeleccionarTodosValidos(true)}
                            className="text-[#0B2340] hover:underline font-semibold"
                          >
                            Seleccionar válidos
                          </button>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() => toggleSeleccionarTodosValidos(false)}
                            className="text-slate-500 hover:underline"
                          >
                            Deseleccionar todos
                          </button>
                        </div>
                        <span className="font-bold text-slate-800">
                          {totalSeleccionados} de {totalValidos} productos listos para consolidar
                        </span>
                      </div>

                      {/* Tabla de Corroboración Detallada */}
                      <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[380px] overflow-y-auto shadow-2xs">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead className="bg-slate-100 text-slate-700 font-bold sticky top-0 z-10 shadow-2xs">
                            <tr>
                              <th className="p-2.5 w-9 text-center border-b border-slate-200">
                                <span className="sr-only">Seleccionar</span>
                              </th>
                              <th className="p-2.5 border-b border-slate-200">ID Consecutivo (CVP)</th>
                              <th className="p-2.5 border-b border-slate-200">ID Producto / Versión</th>
                              <th className="p-2.5 border-b border-slate-200">Tipo de Registro</th>
                              <th className="p-2.5 border-b border-slate-200">Producto Estandarizado</th>
                              <th className="p-2.5 border-b border-slate-200">Tipo</th>
                              <th className="p-2.5 border-b border-slate-200">Marca / Modelo</th>
                              <th className="p-2.5 border-b border-slate-200">Presentación</th>
                              <th className="p-2.5 border-b border-slate-200 text-center">Acciones</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {itemsFiltrados.length === 0 ? (
                              <tr>
                                <td colSpan={9} className="p-8 text-center text-slate-400">
                                  No se encontraron productos con los filtros aplicados.
                                </td>
                              </tr>
                            ) : (
                              itemsFiltrados.map((item) => (
                                <tr
                                  key={item.indice}
                                  className={`hover:bg-slate-50/80 transition-colors ${
                                    !item.esValido
                                      ? 'bg-rose-50/20 opacity-70'
                                      : item.seleccionado
                                      ? 'bg-sky-50/20'
                                      : 'bg-white'
                                  }`}
                                >
                                  {/* Checkbox de inclusión */}
                                  <td className="p-2.5 text-center">
                                    <input
                                      type="checkbox"
                                      disabled={!item.esValido}
                                      checked={item.seleccionado}
                                      onChange={() => toggleSeleccionItem(item.indice)}
                                      className="w-4 h-4 text-[#0B2340] rounded border-slate-300 focus:ring-[#0B2340]"
                                    />
                                  </td>

                                  {/* ID_CVP Consecutivo */}
                                  <td className="p-2.5 font-mono font-bold text-[#0B2340] whitespace-nowrap">
                                    {item.idCvp}
                                  </td>

                                  {/* ID_Producto */}
                                  <td className="p-2.5 font-mono whitespace-nowrap">
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                                        item.tipoRegistro === 'nueva_version'
                                          ? 'bg-blue-100 text-blue-900 border border-blue-200'
                                          : 'bg-slate-100 text-slate-800'
                                      }`}
                                    >
                                      {item.idProducto}
                                    </span>
                                  </td>

                                  {/* Badge de Tipo de Registro */}
                                  <td className="p-2.5 whitespace-nowrap">
                                    {item.tipoRegistro === 'nuevo' && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                        <Sparkles className="w-3 h-3 text-emerald-600" />
                                        Nuevo Producto
                                      </span>
                                    )}
                                    {item.tipoRegistro === 'nueva_version' && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800" title={item.motivoRegistro}>
                                        <GitBranch className="w-3 h-3 text-blue-600" />
                                        Nueva Versión (v2)
                                      </span>
                                    )}
                                    {item.tipoRegistro === 'observacion' && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800" title={item.motivoRegistro}>
                                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                                        Observación
                                      </span>
                                    )}
                                    {item.tipoRegistro === 'incompleto' && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                                        Incompleto
                                      </span>
                                    )}
                                  </td>

                                  {/* Producto Estandarizado */}
                                  <td className="p-2.5">
                                    <div className="font-bold text-slate-900">{item.nombreEstandarizado}</div>
                                    <div className="text-[10px] text-slate-500 truncate max-w-xs">
                                      {item.subcategoria} · {item.categoria}
                                    </div>
                                  </td>

                                  {/* Tipo (Activo / Insumo) */}
                                  <td className="p-2.5 whitespace-nowrap">
                                    <span
                                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                        item.tipoProducto === 'Activo'
                                          ? 'bg-purple-100 text-purple-800'
                                          : 'bg-teal-100 text-teal-800'
                                      }`}
                                    >
                                      {item.tipoProducto}
                                    </span>
                                  </td>

                                  {/* Marca / Modelo */}
                                  <td className="p-2.5 whitespace-nowrap text-slate-700">
                                    <span className="font-semibold">{item.marca}</span>
                                    <span className="text-slate-400 mx-1">/</span>
                                    <span className="text-slate-600">{item.modelo}</span>
                                  </td>

                                  {/* Presentación / Unidad */}
                                  <td className="p-2.5 whitespace-nowrap text-slate-600 text-[11px]">
                                    {item.presentacion} ({item.unidadMedida})
                                  </td>

                                  {/* Acciones */}
                                  <td className="p-2.5 text-center whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => setItemEnEdicion(item)}
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-[#0B2340] hover:bg-sky-50 transition-colors"
                                      title="Editar valores antes de confirmar la importación"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* ===================== TAB 2: RESUMEN EJECUTIVO ===================== */}
                  {tabResumen === 'kpis' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[11px] text-slate-500 block">Total Filas Analizadas</span>
                          <span className="text-xl font-bold text-slate-900">{resumen.totalFilas}</span>
                        </div>
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                          <span className="text-[11px] text-emerald-700 block font-semibold">Nuevos y Versiones</span>
                          <span className="text-xl font-bold text-emerald-900">{resumen.registrosValidos}</span>
                        </div>
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                          <span className="text-[11px] text-amber-700 block font-semibold">Duplicados Omitidos</span>
                          <span className="text-xl font-bold text-amber-900">{resumen.posiblesDuplicados}</span>
                        </div>
                        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl">
                          <span className="text-[11px] text-rose-700 block font-semibold">Filas Incompletas</span>
                          <span className="text-xl font-bold text-rose-900">{resumen.registrosIncompletos}</span>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/60 flex items-start gap-3 text-xs text-sky-900">
                        <Info className="w-4 h-4 text-[#0B2340] shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-bold">Política Institucional de No Sobrescritura y Trazabilidad</p>
                          <p>
                            Los registros identificados como cambio de versión (ej. <strong>SIIL-P0001-V2</strong>) coexistirán ordenadamente con la versión 1 anterior. A cada registro se le ha otorgado una clave consecutiva <strong>SIIL-CVP-XXXX</strong> correlativa sin saltos.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ===================== TAB 3: DUPLICADOS OMITIDOS ===================== */}
                  {tabResumen === 'duplicados' && (
                    <div className="space-y-2">
                      <span className="text-xs text-slate-500 block">
                        Registros que coinciden con productos existentes sin cambio de versión ({resumen.listaDuplicados?.length || 0}):
                      </span>
                      {(!resumen.listaDuplicados || resumen.listaDuplicados.length === 0) ? (
                        <div className="p-8 text-center text-emerald-600 bg-emerald-50 rounded-xl">
                          <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-emerald-600" />
                          <p className="text-xs font-bold">No se detectaron colisiones ni duplicados bloqueantes.</p>
                        </div>
                      ) : (
                        <div className="border border-slate-200 rounded-xl overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100">
                          {resumen.listaDuplicados.map((dup, i) => (
                            <div key={i} className="p-3 bg-amber-50/40 text-xs flex items-start gap-3">
                              <Ban className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <div className="space-y-0.5 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[11px] font-bold text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded">
                                    Fila {dup.fila} · [{dup.hoja}]
                                  </span>
                                  <span className="font-bold text-slate-900">{dup.nombre}</span>
                                  {dup.codigo && dup.codigo !== 'N/A' && (
                                    <span className="font-mono text-[10px] text-slate-500">({dup.codigo})</span>
                                  )}
                                </div>
                                <p className="text-slate-600 text-[11px]">
                                  <strong>Motivo de exclusión:</strong> {dup.motivo}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ===================== TAB 4: INCOMPLETOS ===================== */}
                  {tabResumen === 'incompletos' && (
                    <div className="space-y-2">
                      <span className="text-xs text-slate-500 block">
                        Filas descartadas por falta de campos obligatorios ({resumen.listaIncompletos?.length || 0}):
                      </span>
                      {(!resumen.listaIncompletos || resumen.listaIncompletos.length === 0) ? (
                        <div className="p-8 text-center text-emerald-600 bg-emerald-50 rounded-xl">
                          <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-emerald-600" />
                          <p className="text-xs font-bold">Todas las filas contienen los campos mínimos requeridos.</p>
                        </div>
                      ) : (
                        <div className="border border-slate-200 rounded-xl overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100">
                          {resumen.listaIncompletos.map((inc, i) => (
                            <div key={i} className="p-3 bg-rose-50/40 text-xs flex items-start gap-3">
                              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-mono text-[11px] font-bold text-rose-900 bg-rose-100 px-1.5 py-0.5 rounded">
                                  Fila {inc.fila} · [{inc.hoja}]
                                </span>
                                <p className="text-slate-700 text-xs mt-1">
                                  <strong>Campo:</strong> {inc.campo} — {inc.mensaje}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ===================== TAB 5: HOJAS ===================== */}
                  {tabResumen === 'hojas' && (
                    <div className="space-y-3">
                      {resumen.hojasDetectadas.map((h, idx) => (
                        <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                              Hoja: &ldquo;{h.nombre}&rdquo;
                            </span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {h.totalFilas} registros
                            </span>
                          </div>
                          <div>
                            <span className="text-xs text-slate-500 font-semibold block mb-1">Encabezados detectados:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {h.encabezados.map((col, cIdx) => (
                                <span key={cIdx} className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                                  {col}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Inline de Edición Rápida de Fila */}
        {itemEnEdicion && (
          <div className="fixed inset-0 z-60 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-3 animate-in fade-in">
            <div className="bg-white rounded-2xl p-5 shadow-2xl border border-slate-200 w-full max-w-lg space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-[#0B2340]" />
                  <h4 className="font-bold text-slate-900 text-sm">Corroborar y Ajustar Producto</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setItemEnEdicion(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">ID CVP Consecutivo</label>
                  <input
                    type="text"
                    value={itemEnEdicion.idCvp}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, idCvp: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[#0B2340] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">ID Producto / Versión</label>
                  <input
                    type="text"
                    value={itemEnEdicion.idProducto}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, idProducto: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono"
                    placeholder="ej. SIIL-P0001-V2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-slate-600 font-bold mb-1">Producto Estandarizado</label>
                  <input
                    type="text"
                    value={itemEnEdicion.nombreEstandarizado}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, nombreEstandarizado: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Tipo de Bien</label>
                  <select
                    value={itemEnEdicion.tipoProducto}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, tipoProducto: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
                  >
                    <option value="Activo">Activo</option>
                    <option value="Insumo">Insumo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Tipo de Registro</label>
                  <select
                    value={itemEnEdicion.tipoRegistro}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, tipoRegistro: e.target.value as any })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
                  >
                    <option value="nuevo">Nuevo Producto</option>
                    <option value="nueva_version">Nueva Versión (v2)</option>
                    <option value="observacion">Observación</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Marca</label>
                  <input
                    type="text"
                    value={itemEnEdicion.marca}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, marca: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Modelo / Versión</label>
                  <input
                    type="text"
                    value={itemEnEdicion.modelo}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, modelo: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Unidad Base</label>
                  <input
                    type="text"
                    value={itemEnEdicion.unidadMedida}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, unidadMedida: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Presentación</label>
                  <input
                    type="text"
                    value={itemEnEdicion.presentacion}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, presentacion: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setItemEnEdicion(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => handleGuardarEdicion(itemEnEdicion)}
                  className="px-4 py-1.5 rounded-lg bg-[#0B2340] hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  Aplicar Cambios
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer del Modal */}
        {resumen && !importacionFinalizada && (
          <div className="px-5 sm:px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-700">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
              <span>
                Productos corroborados y seleccionados para consolidar: <strong>{totalSeleccionados}</strong> (de {totalValidos} válidos)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarImportacion}
                disabled={!esAdmin || totalSeleccionados === 0}
                className={`px-5 py-2 text-xs font-bold rounded-lg text-white shadow-xs transition-colors flex items-center gap-2 ${
                  esAdmin && totalSeleccionados > 0
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-slate-400 cursor-not-allowed opacity-60'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                {esAdmin
                  ? `Confirmar e Incorporar ${totalSeleccionados} Productos al Catálogo Maestro`
                  : 'Requiere Administrador SIIL'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
