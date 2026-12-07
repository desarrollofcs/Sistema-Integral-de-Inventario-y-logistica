/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { useInventario } from '../../../context/InventarioContext';
import { useCatalogo } from '../../../context/CatalogoContext';
import {
  FilaCargaMasivaInventario,
  ResumenCargaMasivaResultado,
} from '../../../types/cargaMasivaInventario';
import {
  generarYDescargarPlantillaCargaMasiva,
  leerYValidarExcelCargaMasiva,
  generarReporteErroresExcel,
} from '../../../services/inventarioCargaMasivaService';
import {
  X,
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  CheckSquare,
  History,
  ArrowRight,
  Trash2,
  Check,
  RefreshCw,
} from 'lucide-react';

interface CargaMasivaInventarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerBitacora?: () => void;
}

export const CargaMasivaInventarioModal: React.FC<CargaMasivaInventarioModalProps> = ({
  isOpen,
  onClose,
  onVerBitacora,
}) => {
  const { registrarIngreso, existencias } = useInventario();
  const { productos } = useCatalogo();

  const productosActivos = productos.filter((p) => p.estado === 'Activo');

  // Asistente de 3 Pasos
  const [pasoActual, setPasoActual] = useState<1 | 2 | 3 | 4>(1); // 4 = Resumen Final

  // Estados de carga de archivo y validación
  const [cargandoArchivo, setCargandoArchivo] = useState(false);
  const [errorGlobal, setErrorGlobal] = useState<string | null>(null);
  const [nombreArchivoSubido, setNombreArchivoSubido] = useState<string>('');

  // Filas leídas y procesadas
  const [filas, setFilas] = useState<FilaCargaMasivaInventario[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<'todas' | 'validas' | 'errores' | 'seleccionadas'>('todas');

  // Estado de procesamiento final
  const [procesandoRegistro, setProcesandoRegistro] = useState(false);
  const [resumenFinal, setResumenFinal] = useState<ResumenCargaMasivaResultado | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  // Descarga de Plantilla (Paso 1)
  const handleDescargarPlantilla = () => {
    generarYDescargarPlantillaCargaMasiva(productosActivos);
  };

  // Lectura de Excel (Paso 2)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setErrorGlobal('El archivo debe tener formato Excel válido (.xlsx o .xls).');
      return;
    }

    setCargandoArchivo(true);
    setErrorGlobal(null);
    setNombreArchivoSubido(file.name);

    try {
      const filasParsed = await leerYValidarExcelCargaMasiva(
        file,
        productosActivos,
        existencias
      );
      setFilas(filasParsed);
      setPasoActual(3); // Avanzar a pantalla de corroboración previa
    } catch (err: any) {
      setErrorGlobal(err.message || 'Ocurrió un error al procesar el archivo Excel.');
    } finally {
      setCargandoArchivo(false);
      if (e.target) e.target.value = '';
    }
  };

  // Drag and Drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const fakeEvent = {
        target: { files: e.dataTransfer.files },
      } as unknown as React.ChangeEvent<HTMLInputElement>;
      handleFileChange(fakeEvent);
    }
  };

  // Selección individual de filas
  const handleToggleSeleccionFila = (index: number) => {
    setFilas((prev) =>
      prev.map((f, i) => (i === index ? { ...f, seleccionada: !f.seleccionada } : f))
    );
  };

  // Selección/Deselección masiva
  const handleAceptarTodasValidas = () => {
    setFilas((prev) =>
      prev.map((f) => ({
        ...f,
        seleccionada: f.estadoFila !== 'Con error',
      }))
    );
  };

  const handleDescartarSeleccionadas = () => {
    setFilas((prev) => prev.filter((f) => !f.seleccionada));
  };

  // Descarga de reporte de errores
  const handleDescargarReporteErrores = () => {
    generarReporteErroresExcel(filas);
  };

  // Reset/Reiniciar proceso
  const handleReiniciarModal = () => {
    setPasoActual(1);
    setFilas([]);
    setErrorGlobal(null);
    setNombreArchivoSubido('');
    setResumenFinal(null);
    setFiltroEstado('todas');
  };

  // Confirmación e ingreso a Inventario (Paso 3 -> Paso 4)
  const handleConfirmarIngresoMasivo = () => {
    const seleccionadasValidas = filas.filter(
      (f) => f.seleccionada && f.estadoFila !== 'Con error' && f.dto
    );

    if (seleccionadasValidas.length === 0) {
      setErrorGlobal('No hay filas válidas seleccionadas para registrar en el inventario.');
      return;
    }

    setProcesandoRegistro(true);
    setErrorGlobal(null);

    let creadosCount = 0;
    let rechazadosCount = 0;
    const erroresEncontrados: { fila: number; producto: string; error: string }[] = [];

    seleccionadasValidas.forEach((item) => {
      if (!item.dto) return;
      const res = registrarIngreso(item.dto);
      if (res.success) {
        creadosCount++;
      } else {
        rechazadosCount++;
        erroresEncontrados.push({
          fila: item.filaExcel,
          producto: item.productoNombre || item.idProductoOCodigoInput,
          error: res.error || 'No se pudo guardar la existencia.',
        });
      }
    });

    const totalValidas = filas.filter((f) => f.estadoFila !== 'Con error').length;
    const totalConError = filas.filter((f) => f.estadoFila === 'Con error').length;
    const omitidos = totalValidas - seleccionadasValidas.length;

    setResumenFinal({
      totalDetectadas: filas.length,
      totalValidas,
      totalConError,
      totalSeleccionadas: seleccionadasValidas.length,
      creados: creadosCount,
      rechazados: rechazadosCount,
      omitidos,
      erroresEncontrados,
    });

    setProcesandoRegistro(false);
    setPasoActual(4); // Pasar a pantalla de Resumen Final
  };

  // Cálculos de resumen en tiempo real para Paso 3
  const totalDetectadas = filas.length;
  const totalValidas = filas.filter((f) => f.estadoFila !== 'Con error').length;
  const totalConError = filas.filter((f) => f.estadoFila === 'Con error').length;
  const totalSeleccionadas = filas.filter((f) => f.seleccionada).length;

  const filasFiltradas = filas.filter((f) => {
    if (filtroEstado === 'validas') return f.estadoFila !== 'Con error';
    if (filtroEstado === 'errores') return f.estadoFila === 'Con error';
    if (filtroEstado === 'seleccionadas') return f.seleccionada;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-[1200px] h-[90vh] my-auto bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3.5 shrink-0">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#0B2340] text-white dark:bg-[#0B2340]">
            <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="siil-display text-xl font-extrabold text-slate-900 dark:text-white">Carga masiva de ingresos</h3>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">Desde Excel, con corroboración previa e inspección de existencias</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
        <nav aria-label="Pasos de la carga" className="flex md:w-60 shrink-0 gap-1 overflow-x-auto md:flex-col border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#0D2A47]">
          {([
            ['Descargar plantilla', 'Excel oficial .xlsx'],
            ['Subir Excel', nombreArchivoSubido || 'Archivo completado'],
            ['Validar y confirmar', 'Corroborar filas e ingresar'],
          ] as const).map(([titulo, sub], i) => {
            const n = i + 1;
            const activo = n === 3 ? pasoActual >= 3 : pasoActual === n;
            const habilitado = n === 1 || (n === 2 && pasoActual !== 4) || (n === 3 && filas.length > 0 && pasoActual !== 4);
            return (
              <button
                key={titulo}
                type="button"
                aria-current={activo ? 'step' : undefined}
                disabled={!habilitado && !activo}
                onClick={() => setPasoActual(n as 1 | 2 | 3)}
                className={`flex min-w-44 md:min-w-0 items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${activo ? 'bg-white shadow-xs dark:bg-[#143A5E]' : 'hover:bg-white/70 dark:hover:bg-white/5'}`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${activo ? 'bg-[#0B2340] text-white dark:bg-[#0B2340]' : 'bg-slate-200 text-slate-800 dark:bg-white/10 dark:text-slate-200'}`}>{n}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[13px] font-bold ${activo ? 'text-[#0B2340] dark:text-[#8FBFE3]' : 'text-slate-900 dark:text-white'}`}>{titulo}</span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{sub}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* CUERPO DEL PASO ACTUAL */}
        <div className="flex-1 min-w-0 overflow-y-auto p-6 space-y-6">
          {errorGlobal && (
            <div role="alert" className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorGlobal}</span>
            </div>
          )}

          {/* PASO 1: Descargar Plantilla Excel */}
          {pasoActual === 1 && (
            <div className="space-y-5">
              <div>
                <h4 className="siil-display text-lg font-extrabold text-slate-900 dark:text-white">1. Descargar plantilla oficial</h4>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Plantilla institucional <code className="font-mono text-[13px]">.xlsx</code> con hoja de instrucciones, estructura de carga, bodegas autorizadas y productos activos del Catálogo Maestro.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#0B2340] p-5 text-white dark:bg-[#0D2A47]">
                <span className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-white/12">
                  <Download className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-[220px] flex-1">
                  <div className="siil-display text-[17px] font-extrabold">Plantilla de carga de inventario SIIL</div>
                  <div className="mt-0.5 text-[13px] opacity-80">4 hojas · 21 campos requeridos · sin datos ficticios</div>
                </div>
                <button
                  type="button"
                  onClick={handleDescargarPlantilla}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#0B2340] hover:bg-slate-100 cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> Descargar plantilla
                </button>
              </div>

              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Hojas incluidas</div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {([
                  ['Instrucciones', 'Guía de captura y reglas para Activos e Insumos.'],
                  ['Carga de inventario', 'Hoja limpia con los 21 campos requeridos.'],
                  ['Bodegas autorizadas', 'Las 4 ubicaciones maestras permitidas en SIIL.'],
                  ['Catálogo Maestro referencia', 'Productos activos para consultar IDs y claves.'],
                ] as const).map(([t, d], i) => (
                  <div key={t} className="flex gap-3 rounded-2xl border border-slate-200 p-3.5 dark:border-slate-700">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#E8F2FA] font-mono text-[13px] font-bold text-[#0B2340] dark:bg-white/10 dark:text-sky-300">{i + 1}</span>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{t}</div>
                      <div className="mt-0.5 text-[13px] leading-snug text-slate-500 dark:text-slate-400">{d}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPasoActual(2)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] cursor-pointer"
                >
                  Ya tengo mi archivo <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* PASO 2: Subir Archivo Excel */}
          {pasoActual === 2 && (
            <div className="space-y-6 max-w-2xl mx-auto py-4 text-center">
              <div className="w-16 h-16 rounded-3xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
                <Upload className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                  Paso 2: Subir Archivo Excel (.xlsx)
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
                  Seleccione o arrastre su archivo Excel completado. El sistema analizará las filas sin guardar ningún registro automáticamente en la base de datos.
                </p>
              </div>

              {/* Dropzone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="p-8 border-2 border-dashed border-sky-300 dark:border-sky-800 rounded-3xl bg-sky-50/40 dark:bg-sky-950/20 hover:bg-sky-50/80 dark:hover:bg-sky-950/40 transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {cargandoArchivo ? (
                  <div className="space-y-2 py-4">
                    <RefreshCw className="w-8 h-8 text-[#0B2340] animate-spin mx-auto" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                      Analizando filas y validando reglas institucionales...
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 text-[#0B2340] flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                      <FileSpreadsheet className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                        Haz clic aquí para examinar tus archivos o arrastra el documento Excel
                      </span>
                      <span className="text-[11px] text-slate-400 block mt-1">
                        Soporta archivos <code>.xlsx</code> y <code>.xls</code>
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setPasoActual(1)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Volver a Paso 1
                </button>
              </div>
            </div>
          )}

          {/* PASO 3: Validar y Confirmar Registros (Tabla de Corroboración Previa) */}
          {pasoActual === 3 && (
            <div className="space-y-4">
              {/* Tarjetas KPI de resumen de lectura */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Total Detectadas
                  </span>
                  <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-white mt-0.5">
                    {totalDetectadas}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    Filas Válidas
                  </span>
                  <div className="text-xl font-extrabold font-mono text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {totalValidas}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                    Filas Con Error
                  </span>
                  <div className="text-xl font-extrabold font-mono text-rose-700 dark:text-rose-400 mt-0.5">
                    {totalConError}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B2340] dark:text-sky-300">
                    Seleccionadas
                  </span>
                  <div className="text-xl font-extrabold font-mono text-[#0B2340] dark:text-sky-400 mt-0.5">
                    {totalSeleccionadas}
                  </div>
                </div>
              </div>

              {/* Barra de Herramientas y Filtros */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                {/* Filtros de Pestañas */}
                <div className="flex flex-wrap items-center gap-1 text-xs">
                  <button
                    onClick={() => setFiltroEstado('todas')}
                    className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-colors ${
                      filtroEstado === 'todas'
                        ? 'bg-[#0B2340] text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Todas ({filas.length})
                  </button>
                  <button
                    onClick={() => setFiltroEstado('validas')}
                    className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-colors ${
                      filtroEstado === 'validas'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Válidas ({totalValidas})
                  </button>
                  <button
                    onClick={() => setFiltroEstado('errores')}
                    className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-colors ${
                      filtroEstado === 'errores'
                        ? 'bg-rose-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Con Error ({totalConError})
                  </button>
                  <button
                    onClick={() => setFiltroEstado('seleccionadas')}
                    className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-colors ${
                      filtroEstado === 'seleccionadas'
                        ? 'bg-sky-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Seleccionadas ({totalSeleccionadas})
                  </button>
                </div>

                {/* Acciones de Selección y Reporte */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAceptarTodasValidas}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                    title="Seleccionar todas las filas válidas"
                  >
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Aceptar todas las válidas</span>
                  </button>

                  {totalConError > 0 && (
                    <button
                      type="button"
                      onClick={handleDescargarReporteErrores}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-100 cursor-pointer"
                      title="Descargar archivo Excel con detalle de errores"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Descargar reporte de errores</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleDescartarSeleccionadas}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-xs font-bold cursor-pointer"
                    title="Quitar las filas seleccionadas de la lista de carga"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Descartar seleccionadas</span>
                  </button>
                </div>
              </div>

              {/* Tabla de Corroboración Previa */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 max-h-96">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 uppercase font-bold sticky top-0 z-10">
                    <tr>
                      <th className="py-2.5 px-3 text-center w-10">
                        <input
                          type="checkbox"
                          checked={filas.length > 0 && filas.every((f) => f.seleccionada)}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setFilas((prev) => prev.map((f) => ({ ...f, seleccionada: val })));
                          }}
                          className="rounded border-slate-300 text-[#0B2340] focus:ring-[#0B2340] cursor-pointer"
                        />
                      </th>
                      <th className="py-2.5 px-3 w-16 text-center">Fila</th>
                      <th className="py-2.5 px-3">Producto (Catálogo Maestro)</th>
                      <th className="py-2.5 px-3 text-center w-16">Cant.</th>
                      <th className="py-2.5 px-3">Ubicación Maestra & Interna</th>
                      <th className="py-2.5 px-3 text-center w-20">Tipo</th>
                      <th className="py-2.5 px-3 text-center w-36">Estado</th>
                      <th className="py-2.5 px-3">Detalle de Diagnóstico / Errores</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-medium">
                    {filasFiltradas.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400">
                          No se encontraron filas que coincidan con el filtro seleccionado.
                        </td>
                      </tr>
                    ) : (
                      filasFiltradas.map((f, i) => {
                        const originalIdx = filas.findIndex((orig) => orig.filaExcel === f.filaExcel);
                        return (
                          <tr
                            key={f.filaExcel + '-' + i}
                            className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                              f.estadoFila === 'Con error'
                                ? 'bg-rose-50/30 dark:bg-rose-950/10'
                                : f.seleccionada
                                ? 'bg-sky-50/30 dark:bg-sky-950/10'
                                : ''
                            }`}
                          >
                            <td className="py-2.5 px-3 text-center">
                              <input
                                type="checkbox"
                                checked={f.seleccionada}
                                onChange={() => handleToggleSeleccionFila(originalIdx)}
                                className="rounded border-slate-300 text-[#0B2340] focus:ring-[#0B2340] cursor-pointer"
                              />
                            </td>
                            <td className="py-2.5 px-3 font-mono font-bold text-center text-slate-500">
                              #{f.filaExcel}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-900 dark:text-white leading-tight">
                                {f.productoNombre}
                              </div>
                              <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                                Input: {f.idProductoOCodigoInput || 'N/D'}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900 dark:text-white">
                              {f.cantidad}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-800 dark:text-slate-200 leading-tight">
                                {f.ubicacionMaestra}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                Int: {f.ubicacionInterna || 'Sin especificar'}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  f.tipoProducto === 'Activo'
                                    ? 'bg-sky-100 dark:bg-sky-950 text-[#0B2340]'
                                    : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                }`}
                              >
                                {f.tipoProducto}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  f.estadoFila === 'Lista para registrar'
                                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                    : f.estadoFila === 'Con error'
                                    ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                                    : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                                }`}
                              >
                                {f.estadoFila === 'Lista para registrar' && (
                                  <CheckCircle2 className="w-3 h-3" />
                                )}
                                {f.estadoFila === 'Con error' && <AlertCircle className="w-3 h-3" />}
                                {f.estadoFila === 'Requiere revisión' && (
                                  <AlertTriangle className="w-3 h-3" />
                                )}
                                {f.estadoFila}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-[11px]">
                              {f.errores.length > 0 ? (
                                <ul className="text-rose-600 dark:text-rose-400 list-disc list-inside space-y-0.5 font-medium">
                                  {f.errores.map((err, idxErr) => (
                                    <li key={idxErr}>{err}</li>
                                  ))}
                                </ul>
                              ) : (
                                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                                  <Check className="w-3.5 h-3.5" />
                                  Listo para ingresar a inventario
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Acciones de Footer del Paso 3 */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleReiniciarModal}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar o Subir Otro Archivo
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmarIngresoMasivo}
                    disabled={procesandoRegistro || totalSeleccionadas === 0}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold shadow-md transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {procesandoRegistro ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>
                      Confirmar e ingresar {totalSeleccionadas} registros seleccionados
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PASO 4: Resumen Final post-confirmación */}
          {pasoActual === 4 && resumenFinal && (
            <div className="space-y-6 max-w-2xl mx-auto py-4 text-center">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                  Carga Masiva de Inventario Completada
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Las existencias físicas han sido incorporadas al sistema y se han generado los asientos históricos en la bitácora del Kardex.
                </p>
              </div>

              {/* KPIs del resultado */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-center">
                  <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 block">
                    Registros Creados
                  </span>
                  <div className="text-2xl font-extrabold font-mono text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {resumenFinal.creados}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-center">
                  <span className="text-[10px] font-bold uppercase text-rose-800 dark:text-rose-300 block">
                    Rechazados
                  </span>
                  <div className="text-2xl font-extrabold font-mono text-rose-700 dark:text-rose-400 mt-0.5">
                    {resumenFinal.rechazados}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-center">
                  <span className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 block">
                    Omitidos (No selec.)
                  </span>
                  <div className="text-2xl font-extrabold font-mono text-amber-700 dark:text-amber-400 mt-0.5">
                    {resumenFinal.omitidos}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-center">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Total Detectados
                  </span>
                  <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white mt-0.5">
                    {resumenFinal.totalDetectadas}
                  </div>
                </div>
              </div>

              {/* Botones de acción final */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                {onVerBitacora && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onVerBitacora();
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold shadow-md cursor-pointer"
                  >
                    <History className="w-4 h-4" />
                    <span>Consultar bitácora</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Finalizar y Cerrar
                </button>
              </div>
            </div>
          )}
        </div>
        <aside className="hidden xl:flex w-72 shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-slate-200 p-5 dark:border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Estado de la carga</div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="bg-[#0B2340] p-3.5 text-white dark:bg-[#0D2A47]">
              <div className="truncate font-mono text-xs opacity-80">{nombreArchivoSubido || 'Sin archivo'}</div>
              <div className="siil-display mt-1 text-base font-extrabold leading-tight">
                {pasoActual === 4 ? 'Carga finalizada' : filas.length ? 'Archivo leído' : 'Esperando Excel'}
              </div>
            </div>
            <dl className="flex flex-col gap-2.5 bg-white px-3.5 py-3 dark:bg-[#10304F]">
              {([
                ['Filas detectadas', filas.length ? String(totalDetectadas) : '—'],
                ['Válidas / con error', filas.length ? `${totalValidas} / ${totalConError}` : '—'],
                ['Seleccionadas para ingresar', filas.length ? String(totalSeleccionadas) : '—'],
                ...(resumenFinal ? [['Registros creados', String(resumenFinal.creados)] as const] : []),
              ] as const).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
                  <dd className="text-[13px] font-semibold text-slate-900 dark:text-white">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl bg-[#E8F2FA] px-3.5 py-3 text-xs leading-relaxed text-[#0B2340] dark:bg-white/5 dark:text-slate-300">
            Nada se registra hasta que corrobores las filas en el paso 3.
          </div>
        </aside>
        </div>
      </div>
    </div>
  );
};
