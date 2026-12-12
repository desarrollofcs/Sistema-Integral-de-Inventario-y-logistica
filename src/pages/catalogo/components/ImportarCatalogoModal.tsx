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
  X,
  GitBranch,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import { ModalShell, BTN, TONO, TARJETA } from '../../../components/siil/ui';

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

  const [filtroTipoRegistro, setFiltroTipoRegistro] = useState<'todos' | 'nuevo' | 'nueva_version' | 'observacion'>('todos');
  const [busquedaCorroboracion, setBusquedaCorroboracion] = useState('');
  const [itemEnEdicion, setItemEnEdicion] = useState<ItemImportacionCorroboracion | null>(null);

  const itemsFiltrados = useMemo(() => {
    return itemsCorroboracion.filter((item) => {
      if (filtroTipoRegistro !== 'todos' && item.tipoRegistro !== filtroTipoRegistro) return false;
      if (busquedaCorroboracion.trim()) {
        const q = busquedaCorroboracion.toLowerCase();
        return (
          item.nombreEstandarizado?.toLowerCase().includes(q) ||
          item.idCvp?.toLowerCase().includes(q) ||
          item.idProducto?.toLowerCase().includes(q) ||
          item.marca?.toLowerCase().includes(q) ||
          item.modelo?.toLowerCase().includes(q) ||
          false
        );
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

  const toggleSeleccionItem = (indice: number) => {
    setItemsCorroboracion((prev) =>
      prev.map((item) =>
        item.indice === indice ? { ...item, seleccionado: !item.seleccionado } : item
      )
    );
  };

  const toggleSeleccionarTodosValidos = (seleccionar: boolean) => {
    setItemsCorroboracion((prev) =>
      prev.map((item) => (item.esValido ? { ...item, seleccionado: seleccionar } : item))
    );
  };

  const handleGuardarEdicion = (itemEditado: ItemImportacionCorroboracion) => {
    setItemsCorroboracion((prev) =>
      prev.map((it) => (it.indice === itemEditado.indice ? itemEditado : it))
    );
    setItemEnEdicion(null);
  };

  const totalValidos = itemsCorroboracion.filter((i) => i.esValido).length;
  const totalSeleccionados = itemsCorroboracion.filter((i) => i.seleccionado).length;
  const countNuevos = itemsCorroboracion.filter((i) => i.tipoRegistro === 'nuevo').length;
  const countVersiones = itemsCorroboracion.filter((i) => i.tipoRegistro === 'nueva_version').length;
  const countObservaciones = itemsCorroboracion.filter((i) => i.tipoRegistro === 'observacion').length;

  const handleConfirmarImportacion = () => {
    if (!esAdmin || !resumen) return;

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

  const navItems = resumen && !cargando
    ? [
        { id: 'corroboracion', label: `Corroboración (${itemsCorroboracion.length})` },
        { id: 'kpis', label: `Resumen (${resumen.totalFilas})` },
        { id: 'duplicados', label: `Duplicados (${resumen.posiblesDuplicados})` },
        { id: 'incompletos', label: `Incompletos (${resumen.registrosIncompletos})` },
        { id: 'hojas', label: `Hojas (${resumen.hojasDetectadas.length})` },
      ]
    : undefined;

  return (
    <>
      <ModalShell
        onClose={onClose}
        icon={FileSpreadsheet}
        titulo="Importación de Catálogo Maestro"
        subtitulo="Plantilla oficial con autoasignación consecutiva SIIL-CVP"
        acciones={
          <button type="button" onClick={handleDescargarPlantilla} className={BTN.secundarioSm}>
            <Download className="w-4 h-4" />
            Plantilla (.xlsx)
          </button>
        }
        nav={navItems ? { items: navItems, activo: tabResumen, onChange: (id) => setTabResumen(id as typeof tabResumen), titulo: 'Secciones' } : undefined}
        footer={
          resumen && !importacionFinalizada ? (
            <>
              <span className="mr-auto flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                Seleccionados: <strong>{totalSeleccionados}</strong> de {totalValidos}
              </span>
              <button type="button" onClick={onClose} className={BTN.secundarioSm}>Cancelar</button>
              <button
                type="button"
                onClick={handleConfirmarImportacion}
                disabled={!esAdmin || totalSeleccionados === 0}
                className={BTN.primarioSm}
              >
                <ShieldCheck className="w-4 h-4" />
                {esAdmin
                  ? `Incorporar ${totalSeleccionados} productos`
                  : 'Requiere Administrador SIIL'}
              </button>
            </>
          ) : undefined
        }
      >
        {/* Advertencia de rol */}
        {!esAdmin && (
          <div className={`flex items-center gap-2 rounded-2xl p-3.5 text-sm ${TONO.ambar}`}>
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Modo consulta ({demoRole}):</strong> Puede cargar y corroborar, pero la confirmación requiere Administrador SIIL.
            </span>
          </div>
        )}

        {importacionFinalizada ? (
          <div className="p-12 text-center flex flex-col items-center justify-center animate-in fade-in">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${TONO.verde}`}>
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold text-[#0E2A47] dark:text-white mb-2">¡Catálogo consolidado!</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg">
              Se incorporaron <strong>{totalSeleccionados}</strong> productos al Catálogo Maestro con claves SIIL-CVP.
            </p>
          </div>
        ) : (
          <>
            {/* Zona de carga (sin resumen) */}
            {!resumen && !cargando && (
              <>
                <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-4 ${TARJETA}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TONO.verde}`}>
                      <Download className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0E2A47] dark:text-white">Plantilla oficial de importación masiva</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        Estructura altas masivas con columnas: <code>ID_CVP</code>, <code>ID_Producto</code>, <code>Marca</code>, <code>Modelo_Versión</code>, <code>Unidad_Base</code>.
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={handleDescargarPlantilla} className={BTN.primarioSm}>
                    <Download className="w-4 h-4" />
                    Descargar plantilla
                  </button>
                </div>

                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`${TARJETA} border-dashed border-2 rounded-2xl p-8 text-center cursor-pointer transition-all hover:border-[#0B2340] dark:hover:border-[#8FBFE3]`}
                >
                  <input ref={fileInputRef} type="file" accept=".xlsx, .xls" onChange={handleFileChange} className="hidden" />
                  <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-3 ${TONO.azul}`}>
                    <Upload className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-[#0E2A47] dark:text-white">
                    {archivo ? archivo.name : 'Arrastra el archivo Excel del Catálogo Maestro'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl mx-auto">
                    Formatos: <code>.xlsx</code> y <code>.xls</code>. Se generarán correlativos <code>SIIL-CVP-XXXX</code>.
                  </p>
                  <span className={`mt-3 inline-block ${BTN.secundarioSm}`}>
                    {archivo ? 'Cambiar archivo' : 'Seleccionar archivo local'}
                  </span>
                </div>
              </>
            )}

            {cargando && (
              <div className="p-8 text-center space-y-2">
                <RefreshCw className="w-8 h-8 text-[#0B2340] dark:text-[#8FBFE3] animate-spin mx-auto" />
                <p className="text-sm font-semibold text-[#0E2A47] dark:text-white">Procesando y generando consecutivos SIIL-CVP...</p>
                <p className="text-xs text-slate-400">Verificando versiones y preparando corroboración</p>
              </div>
            )}

            {errorProceso && (
              <div className={`flex items-center gap-2 rounded-2xl p-4 text-sm ${TONO.rojo}`}>
                <AlertCircle className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-bold">Error en la lectura del archivo</p>
                  <p>{errorProceso}</p>
                </div>
              </div>
            )}

            {/* Contenido de pestañas */}
            {resumen && !cargando && (
              <>
                {tabResumen === 'corroboracion' && (
                  <div className="space-y-3">
                    <div className={`flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl p-3.5 ${TONO.azul}`}>
                      <div className="space-y-1">
                        <span className="font-bold flex items-center gap-1.5 text-sm">
                          <ShieldCheck className="w-4 h-4" />
                          Corroboración de IDs y versiones
                        </span>
                        <p className="text-xs opacity-80 leading-relaxed">
                          <strong>ID_CVP:</strong> Consecutivo sin saltos. <strong>ID_Producto:</strong> Diferencia productos nuevos de cambios de versión.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold shrink-0">
                        <span className={`px-2.5 py-1 rounded-lg ${TONO.verde}`}>{countNuevos} Nuevos</span>
                        <span className={`px-2.5 py-1 rounded-lg ${TONO.azul}`}>{countVersiones} Versiones v2</span>
                        {countObservaciones > 0 && (
                          <span className={`px-2.5 py-1 rounded-lg ${TONO.ambar}`}>{countObservaciones} Observaciones</span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                        <span className="text-slate-500 dark:text-slate-400 font-semibold text-xs mr-1 flex items-center gap-1">
                          <SlidersHorizontal className="w-3.5 h-3.5" /> Filtrar:
                        </span>
                        {([
                          { key: 'todos', label: `Todos (${itemsCorroboracion.length})` },
                          { key: 'nuevo', label: `Nuevos (${countNuevos})` },
                          { key: 'nueva_version', label: `Versiones (${countVersiones})` },
                          ...(countObservaciones > 0 ? [{ key: 'observacion', label: `Observaciones (${countObservaciones})` }] : []),
                        ] as const).map(({ key, label }) => (
                          <button
                            key={key}
                            onClick={() => setFiltroTipoRegistro(key as typeof filtroTipoRegistro)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              filtroTipoRegistro === key
                                ? 'bg-[#0B2340] text-white dark:bg-[#8FBFE3] dark:text-[#0B2340]'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/20'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                        <input
                          type="text"
                          placeholder="Buscar por ID, nombre o modelo..."
                          value={busquedaCorroboracion}
                          onChange={(e) => setBusquedaCorroboracion(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white focus:outline-hidden focus:border-[#0B2340] dark:focus:border-[#8FBFE3]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 px-1">
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => toggleSeleccionarTodosValidos(true)} className="text-[#0B2340] dark:text-[#8FBFE3] hover:underline font-semibold">
                          Seleccionar válidos
                        </button>
                        <span>·</span>
                        <button type="button" onClick={() => toggleSeleccionarTodosValidos(false)} className="text-slate-500 hover:underline">
                          Deseleccionar todos
                        </button>
                      </div>
                      <span className="font-bold">{totalSeleccionados} de {totalValidos} listos para consolidar</span>
                    </div>

                    <div className={`${TARJETA} overflow-hidden max-h-[380px] overflow-y-auto`}>
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-100 dark:bg-[#0B2340] text-slate-700 dark:text-slate-200 font-bold sticky top-0 z-10">
                          <tr>
                            <th className="p-2.5 w-9 text-center border-b border-slate-200 dark:border-slate-600"><span className="sr-only">Sel.</span></th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">ID CVP</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">ID Producto</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Tipo</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Producto</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Clase</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Marca / Modelo</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600">Presentación</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-600 text-center">Acc.</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                          {itemsFiltrados.length === 0 ? (
                            <tr><td colSpan={9} className="p-8 text-center text-slate-400">Sin resultados</td></tr>
                          ) : (
                            itemsFiltrados.map((item) => (
                              <tr key={item.indice} className={`transition-colors ${!item.esValido ? 'opacity-50' : item.seleccionado ? 'bg-[#E8F2FA]/50 dark:bg-white/5' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}>
                                <td className="p-2.5 text-center">
                                  <input type="checkbox" disabled={!item.esValido} checked={item.seleccionado} onChange={() => toggleSeleccionItem(item.indice)} className="w-4 h-4 rounded border-slate-300 text-[#0B2340] focus:ring-[#0B2340]" />
                                </td>
                                <td className="p-2.5 font-mono font-bold text-[#0B2340] dark:text-[#8FBFE3] whitespace-nowrap">{item.idCvp}</td>
                                <td className="p-2.5 font-mono whitespace-nowrap">
                                  <span className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${item.tipoRegistro === 'nueva_version' ? TONO.azul : 'bg-slate-100 text-slate-800 dark:bg-white/10 dark:text-slate-200'}`}>{item.idProducto}</span>
                                </td>
                                <td className="p-2.5 whitespace-nowrap">
                                  {item.tipoRegistro === 'nuevo' && <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${TONO.verde}`}><Sparkles className="w-3 h-3" />Nuevo</span>}
                                  {item.tipoRegistro === 'nueva_version' && <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${TONO.azul}`}><GitBranch className="w-3 h-3" />Versión</span>}
                                  {item.tipoRegistro === 'observacion' && <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${TONO.ambar}`}><AlertTriangle className="w-3 h-3" />Obs.</span>}
                                  {item.tipoRegistro === 'incompleto' && <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${TONO.rojo}`}>Incompleto</span>}
                                </td>
                                <td className="p-2.5">
                                  <div className="font-bold text-[#0E2A47] dark:text-white">{item.nombreEstandarizado}</div>
                                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-xs">{item.subcategoria} · {item.categoria}</div>
                                </td>
                                <td className="p-2.5 whitespace-nowrap">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.tipoProducto === 'Activo' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' : TONO.verde}`}>{item.tipoProducto}</span>
                                </td>
                                <td className="p-2.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                                  <span className="font-semibold">{item.marca}</span> / <span className="text-slate-500">{item.modelo}</span>
                                </td>
                                <td className="p-2.5 whitespace-nowrap text-slate-600 dark:text-slate-400 text-[11px]">{item.presentacion} ({item.unidadMedida})</td>
                                <td className="p-2.5 text-center">
                                  <button type="button" onClick={() => setItemEnEdicion(item)} className="p-1.5 rounded-lg text-slate-500 hover:text-[#0B2340] hover:bg-slate-100 dark:hover:bg-white/10 dark:hover:text-[#8FBFE3] transition-colors" title="Editar">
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

                {tabResumen === 'kpis' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className={`p-4 rounded-2xl ${TARJETA}`}>
                        <span className="text-xs text-slate-500 dark:text-slate-400 block">Total analizadas</span>
                        <span className="text-2xl font-bold text-[#0E2A47] dark:text-white">{resumen.totalFilas}</span>
                      </div>
                      <div className={`p-4 rounded-2xl ${TONO.verde}`}>
                        <span className="text-xs font-semibold block">Nuevos y versiones</span>
                        <span className="text-2xl font-bold">{resumen.registrosValidos}</span>
                      </div>
                      <div className={`p-4 rounded-2xl ${TONO.ambar}`}>
                        <span className="text-xs font-semibold block">Duplicados omitidos</span>
                        <span className="text-2xl font-bold">{resumen.posiblesDuplicados}</span>
                      </div>
                      <div className={`p-4 rounded-2xl ${TONO.rojo}`}>
                        <span className="text-xs font-semibold block">Incompletas</span>
                        <span className="text-2xl font-bold">{resumen.registrosIncompletos}</span>
                      </div>
                    </div>
                    <div className={`flex items-start gap-3 rounded-2xl p-4 text-sm ${TONO.azul}`}>
                      <Info className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-bold">Política de no sobrescritura</p>
                        <p className="text-xs opacity-80">Los cambios de versión coexisten con la versión anterior. Cada registro recibe un SIIL-CVP correlativo.</p>
                      </div>
                    </div>
                  </div>
                )}

                {tabResumen === 'duplicados' && (
                  <div className="space-y-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">Coinciden con productos existentes ({resumen.listaDuplicados?.length || 0}):</span>
                    {(!resumen.listaDuplicados || resumen.listaDuplicados.length === 0) ? (
                      <div className={`p-8 text-center rounded-2xl ${TONO.verde}`}>
                        <CheckCircle2 className="w-6 h-6 mx-auto mb-1" />
                        <p className="text-xs font-bold">Sin duplicados.</p>
                      </div>
                    ) : (
                      <div className={`${TARJETA} overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700`}>
                        {resumen.listaDuplicados.map((dup, i) => (
                          <div key={i} className="p-3 text-xs flex items-start gap-3">
                            <Ban className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <div className="space-y-0.5 flex-1">
                              <div className="flex items-center gap-2">
                                <span className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded ${TONO.ambar}`}>Fila {dup.fila} · [{dup.hoja}]</span>
                                <span className="font-bold text-[#0E2A47] dark:text-white">{dup.nombre}</span>
                                {dup.codigo && dup.codigo !== 'N/A' && <span className="font-mono text-[10px] text-slate-500">({dup.codigo})</span>}
                              </div>
                              <p className="text-slate-600 dark:text-slate-400 text-[11px]"><strong>Motivo:</strong> {dup.motivo}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {tabResumen === 'incompletos' && (
                  <div className="space-y-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">Descartadas por campos faltantes ({resumen.listaIncompletos?.length || 0}):</span>
                    {(!resumen.listaIncompletos || resumen.listaIncompletos.length === 0) ? (
                      <div className={`p-8 text-center rounded-2xl ${TONO.verde}`}>
                        <CheckCircle2 className="w-6 h-6 mx-auto mb-1" />
                        <p className="text-xs font-bold">Todas las filas son completas.</p>
                      </div>
                    ) : (
                      <div className={`${TARJETA} overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700`}>
                        {resumen.listaIncompletos.map((inc, i) => (
                          <div key={i} className="p-3 text-xs flex items-start gap-3">
                            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                            <div>
                              <span className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded ${TONO.rojo}`}>Fila {inc.fila} · [{inc.hoja}]</span>
                              <p className="text-slate-700 dark:text-slate-300 text-xs mt-1"><strong>Campo:</strong> {inc.campo} — {inc.mensaje}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {tabResumen === 'hojas' && (
                  <div className="space-y-3">
                    {resumen.hojasDetectadas.map((h, idx) => (
                      <div key={idx} className={`p-4 rounded-2xl ${TARJETA}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-sm text-[#0E2A47] dark:text-white flex items-center gap-2">
                            <FileSpreadsheet className="w-4 h-4 text-[#00695F] dark:text-emerald-300" />
                            Hoja: &ldquo;{h.nombre}&rdquo;
                          </span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded ${TONO.neutro}`}>{h.totalFilas} registros</span>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block mb-1">Encabezados:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {h.encabezados.map((col, cIdx) => (
                              <span key={cIdx} className={`px-2 py-0.5 rounded text-[11px] font-mono ${TONO.neutro}`}>{col}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </ModalShell>

      {/* Modal de edición rápida */}
      {itemEnEdicion && (
        <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in">
          <div className={`${TARJETA} p-5 shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-[#0B2340] dark:text-[#8FBFE3]" />
                <h4 className="font-bold text-[#0E2A47] dark:text-white text-sm">Corroborar y ajustar producto</h4>
              </div>
              <button type="button" onClick={() => setItemEnEdicion(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-md">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {([
                { label: 'ID CVP Consecutivo', key: 'idCvp' as const, mono: true },
                { label: 'ID Producto / Versión', key: 'idProducto' as const, mono: true },
              ] as const).map(({ label, key, mono }) => (
                <div key={key}>
                  <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">{label}</label>
                  <input
                    type="text"
                    value={itemEnEdicion[key]}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, [key]: e.target.value })}
                    className={`w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white ${mono ? 'font-mono' : ''}`}
                  />
                </div>
              ))}
              <div className="col-span-2">
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">Producto estandarizado</label>
                <input
                  type="text"
                  value={itemEnEdicion.nombreEstandarizado}
                  onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, nombreEstandarizado: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white font-bold"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">Tipo de bien</label>
                <select
                  value={itemEnEdicion.tipoProducto}
                  onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, tipoProducto: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white"
                >
                  <option value="Activo">Activo</option>
                  <option value="Insumo">Insumo</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">Tipo de registro</label>
                <select
                  value={itemEnEdicion.tipoRegistro}
                  onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, tipoRegistro: e.target.value as any })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white"
                >
                  <option value="nuevo">Nuevo producto</option>
                  <option value="nueva_version">Nueva versión (v2)</option>
                  <option value="observacion">Observación</option>
                </select>
              </div>
              {([
                { label: 'Categoría', key: 'categoria' as const },
                { label: 'Subcategoría', key: 'subcategoria' as const },
                { label: 'Familia', key: 'familia' as const },
                { label: 'Tipo de control', key: 'tipoControl' as const },
                { label: 'Marca', key: 'marca' as const },
                { label: 'Modelo / Versión', key: 'modelo' as const },
                { label: 'Unidad de medida', key: 'unidadMedida' as const },
                { label: 'Presentación', key: 'presentacion' as const },
                { label: 'Registro sanitario', key: 'registroSanitario' as const },
              ] as const).map(({ label, key }) => (
                <div key={key}>
                  <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">{label}</label>
                  <input
                    type="text"
                    value={itemEnEdicion[key] || ''}
                    onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, [key]: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white"
                  />
                </div>
              ))}
              <div className="col-span-2">
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={itemEnEdicion.descripcion || ''}
                  onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, descripcion: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white resize-none"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">Observaciones</label>
                <textarea
                  rows={2}
                  value={itemEnEdicion.observaciones || ''}
                  onChange={(e) => setItemEnEdicion({ ...itemEnEdicion, observaciones: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 dark:bg-[#0D2A47] dark:text-white resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button type="button" onClick={() => setItemEnEdicion(null)} className={BTN.secundarioSm}>Cancelar</button>
              <button type="button" onClick={() => handleGuardarEdicion(itemEnEdicion)} className={BTN.primarioSm}>
                <Check className="w-3.5 h-3.5" />
                Aplicar cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
