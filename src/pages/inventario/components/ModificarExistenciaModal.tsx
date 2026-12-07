/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ExistenciaInventario,
  TipoUbicacionBodega,
  UnidadFisicaActivo,
  LoteInventario,
  ArchivoAdjuntoInventario,
} from '../../../types/inventario';
import { ArchivoAdjuntoUpload } from './ArchivoAdjuntoUpload';
import { useInventario } from '../../../context/InventarioContext';
import { useAuth } from '../../../context/AuthContext';
import { useCatalogo } from '../../../context/CatalogoContext';
import { normalizarNombreBodega } from '../../../data/inventarioInitialData';
import {
  X,
  Edit3,
  Save,
  Building2,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Bell,
  Calendar,
  FileText,
  Boxes,
  Camera,
  Upload,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  Check,
} from 'lucide-react';

interface ModificarExistenciaModalProps {
  isOpen: boolean;
  onClose: () => void;
  existencia: ExistenciaInventario | null;
  onIrACatalogoMaestro?: () => void;
}

export const ModificarExistenciaModal: React.FC<ModificarExistenciaModalProps> = ({
  isOpen,
  onClose,
  existencia,
  onIrACatalogoMaestro,
}) => {
  const {
    modificarExistencia,
    ubicacionesBodegaPermitidas,
    proveedores,
    agregarProveedor,
  } = useInventario();
  const { user } = useAuth();
  const { productos: catalogoProductos } = useCatalogo();

  // Estados del formulario
  const [tipoBodega, setTipoBodega] = useState<TipoUbicacionBodega>('Bodega 1');
  const [proveedorId, setProveedorId] = useState<string>('');
  const [proveedorNombre, setProveedorNombre] = useState<string>('');
  const [nuevoProveedorTexto, setNuevoProveedorTexto] = useState<string>('');
  const [mostrarInputNuevoProveedor, setMostrarInputNuevoProveedor] = useState(false);

  const [ubicacionInterna, setUbicacionInterna] = useState<string>('');
  const [detalleProcedencia, setDetalleProcedencia] = useState<string>('');
  const [responsableGeneral, setResponsableGeneral] = useState<string>('');
  const [observaciones, setObservaciones] = useState<string>('');

  // Fotografía del producto y sincronización con Catálogo Maestro
  const [evidenciaImagen, setEvidenciaImagen] = useState<string>('');
  const [origenImagen, setOrigenImagen] = useState<'catalogo' | 'personalizada' | 'ninguna'>('ninguna');
  const imagenFileInputRef = useRef<HTMLInputElement | null>(null);

  // Atributos de Factura / Comprobante
  const [numeroFactura, setNumeroFactura] = useState<string>('');
  const [facturaCompra, setFacturaCompra] = useState<ArchivoAdjuntoInventario | null>(null);

  // Atributos de Activos / Equipos
  const [marca, setMarca] = useState<string>('');
  const [modelo, setModelo] = useState<string>('');
  const [fechaCompra, setFechaCompra] = useState<string>('');
  const [tieneGarantia, setTieneGarantia] = useState<boolean>(false);
  const [tipoGarantia, setTipoGarantia] = useState<string>('');
  const [mesesGarantia, setMesesGarantia] = useState<number>(12);
  const [fechaVencimientoGarantia, setFechaVencimientoGarantia] = useState<string>('');
  const [seriesUnidades, setSeriesUnidades] = useState<{ id: string; serie: string }[]>([]);

  // Atributos de Insumos / Lotes
  const [numeroLote, setNumeroLote] = useState<string>('');
  const [fechaCaducidad, setFechaCaducidad] = useState<string>('');

  // Justificación obligatoria y estado de envío
  const [motivoCorreccion, setMotivoCorreccion] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [guardadoExitoso, setGuardadoExitoso] = useState<boolean>(false);

  // Producto correspondiente en Catálogo Maestro
  const prodCatalogo = existencia
    ? catalogoProductos.find(
        (p) =>
          p.id === existencia.productoId ||
          p.codigoOriginal === existencia.productoCodigo ||
          p.nombreEstandarizado.toLowerCase() === existencia.productoNombre.toLowerCase()
      )
    : null;

  useEffect(() => {
    if (existencia && isOpen) {
      setTipoBodega(
        normalizarNombreBodega(existencia.tipoBodega || existencia.almacen) as TipoUbicacionBodega
      );
      setProveedorId(existencia.proveedorId || '');
      setProveedorNombre(existencia.proveedorNombre || '');
      setNuevoProveedorTexto('');
      setMostrarInputNuevoProveedor(false);

      setUbicacionInterna(existencia.ubicacion || '');
      setDetalleProcedencia(existencia.detalleProcedencia || '');
      setResponsableGeneral(existencia.responsableGeneral || '');
      setObservaciones(existencia.observaciones || '');

      setNumeroFactura(
        existencia.numeroFactura ||
        existencia.unidadesActivo?.find(u => u.numeroFactura)?.numeroFactura ||
        ''
      );
      setFacturaCompra(
        existencia.facturaCompra ||
        existencia.unidadesActivo?.find(u => u.facturaCompra)?.facturaCompra ||
        null
      );

      // Inicializar imagen (existencia previa o Catálogo Maestro)
      const pCat = catalogoProductos.find(
        (p) =>
          p.id === existencia.productoId ||
          p.codigoOriginal === existencia.productoCodigo ||
          p.nombreEstandarizado.toLowerCase() === existencia.productoNombre.toLowerCase()
      );
      const imgInicial = existencia.evidenciaImagen || existencia.imagenUrl || pCat?.evidenciaImagen || '';
      setEvidenciaImagen(imgInicial);
      if (imgInicial) {
        setOrigenImagen(pCat?.evidenciaImagen && imgInicial === pCat.evidenciaImagen ? 'catalogo' : 'personalizada');
      } else {
        setOrigenImagen('ninguna');
      }

      setMarca(existencia.marca || '');
      setModelo(existencia.modelo || '');
      setFechaCompra(existencia.fechaCompra || '');
      setTieneGarantia(!!existencia.tipoGarantia);
      setTipoGarantia(existencia.tipoGarantia || '');

      if (existencia.unidadesActivo && existencia.unidadesActivo.length > 0) {
        setSeriesUnidades(
          existencia.unidadesActivo.map((u) => ({
            id: u.id,
            serie: u.numeroSerie,
          }))
        );
        if (existencia.unidadesActivo[0]?.mesesGarantia) {
          setMesesGarantia(existencia.unidadesActivo[0].mesesGarantia);
        }
        if (existencia.unidadesActivo[0]?.fechaVencimientoGarantia) {
          setFechaVencimientoGarantia(existencia.unidadesActivo[0].fechaVencimientoGarantia);
        }
      } else {
        setSeriesUnidades([]);
      }

      if (existencia.lotes && existencia.lotes.length > 0) {
        setNumeroLote(existencia.lotes[0].lote || '');
        setFechaCaducidad(existencia.lotes[0].fechaCaducidad || '');
      } else {
        setNumeroLote('');
        setFechaCaducidad('');
      }

      setMotivoCorreccion('');
      setError(null);
      setGuardadoExitoso(false);
    }
  }, [existencia, isOpen, catalogoProductos]);

  if (!isOpen || !existencia) return null;

  const isActivo = existencia.tipoProducto === 'Activo';

  const handleProveedorSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__NUEVO__') {
      setMostrarInputNuevoProveedor(true);
      setProveedorId('');
      setProveedorNombre('');
    } else {
      setMostrarInputNuevoProveedor(false);
      setProveedorId(val);
      const provObj = proveedores.find((p) => p.id === val);
      setProveedorNombre(provObj?.nombre || '');
    }
  };

  const handleTomarImagenDeCatalogo = () => {
    if (prodCatalogo?.evidenciaImagen) {
      setEvidenciaImagen(prodCatalogo.evidenciaImagen);
      setOrigenImagen('catalogo');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('El archivo seleccionado debe ser una imagen válida (.jpg, .png, .webp).');
      return;
    }

    if (file.size > 2.5 * 1024 * 1024) {
      setError('La imagen física seleccionada supera el límite máximo permitido de 2.5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEvidenciaImagen(reader.result);
        setOrigenImagen('personalizada');
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoverImagen = () => {
    setEvidenciaImagen('');
    setOrigenImagen('ninguna');
    if (imagenFileInputRef.current) imagenFileInputRef.current.value = '';
  };

  const handleCrearNuevoProveedor = () => {
    if (!nuevoProveedorTexto.trim()) return;
    const nuevo = agregarProveedor(nuevoProveedorTexto.trim());
    setProveedorId(nuevo.id);
    setProveedorNombre(nuevo.nombre);
    setMostrarInputNuevoProveedor(false);
    setNuevoProveedorTexto('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!motivoCorreccion.trim() || motivoCorreccion.trim().length < 8) {
      setError(
        'La justificación o motivo de la corrección es obligatoria (mínimo 8 caracteres) para auditoría institucional.'
      );
      return;
    }

    if (!ubicacionInterna.trim()) {
      setError('La ubicación física interna (pasillo, estante o nivel) es obligatoria.');
      return;
    }

    // Actualizar unidades de activo si aplica
    let unidadesActivoActualizadas: UnidadFisicaActivo[] = existencia.unidadesActivo || [];
    if (isActivo && seriesUnidades.length > 0) {
      unidadesActivoActualizadas = unidadesActivoActualizadas.map((u) => {
        const encontrada = seriesUnidades.find((s) => s.id === u.id);
        return {
          ...u,
          numeroSerie: encontrada ? encontrada.serie.trim() || u.numeroSerie : u.numeroSerie,
          marca: marca.trim() || u.marca,
          modelo: modelo.trim() || u.modelo,
          responsableAsignado: responsableGeneral.trim() || u.responsableAsignado,
          fechaCompra: fechaCompra || u.fechaCompra,
          tipoGarantia: tieneGarantia ? tipoGarantia || 'Garantía del fabricante' : undefined,
          mesesGarantia: tieneGarantia ? mesesGarantia : undefined,
          fechaVencimientoGarantia: tieneGarantia ? fechaVencimientoGarantia : undefined,
          tipoBodega,
          proveedorId: proveedorId || u.proveedorId,
          proveedorNombre: proveedorNombre || u.proveedorNombre,
          detalleProcedencia: detalleProcedencia.trim() || u.detalleProcedencia,
          numeroFactura: numeroFactura.trim() || u.numeroFactura,
          facturaCompra: facturaCompra || u.facturaCompra,
        };
      });
    }

    // Actualizar lotes si aplica
    let lotesActualizados: LoteInventario[] = existencia.lotes || [];
    if (!isActivo && (numeroLote.trim() || fechaCaducidad || fechaCompra)) {
      if (lotesActualizados.length > 0) {
        lotesActualizados = lotesActualizados.map((l, idx) =>
          idx === 0
            ? {
                ...l,
                lote: numeroLote.trim() || l.lote,
                fechaCaducidad: fechaCaducidad || l.fechaCaducidad,
                fechaCompra: fechaCompra || l.fechaCompra,
                tipoBodega,
                proveedorId: proveedorId || l.proveedorId,
                proveedorNombre: proveedorNombre || l.proveedorNombre,
                detalleProcedencia: detalleProcedencia.trim() || l.detalleProcedencia,
              }
            : l
        );
      } else {
        lotesActualizados = [
          {
            lote: numeroLote.trim() || 'LOTE-STD',
            fechaCaducidad: fechaCaducidad || '2028-12-31',
            fechaCompra,
            cantidad: existencia.existenciaDisponible,
            tipoBodega,
            proveedorId: proveedorId || undefined,
            proveedorNombre: proveedorNombre || undefined,
            fechaIngreso: new Date().toISOString().split('T')[0],
          },
        ];
      }
    }

    const res = modificarExistencia(
      existencia.id,
      {
        almacen: tipoBodega,
        tipoBodega,
        proveedorId: proveedorId || undefined,
        proveedorNombre: proveedorNombre || undefined,
        ubicacion: ubicacionInterna.trim(),
        detalleProcedencia: detalleProcedencia.trim() || undefined,
        responsableGeneral: responsableGeneral.trim() || existencia.responsableGeneral,
        marca: marca.trim() || existencia.marca,
        modelo: modelo.trim() || existencia.modelo,
        fechaCompra: fechaCompra || existencia.fechaCompra,
        numeroFactura: numeroFactura.trim() || undefined,
        facturaCompra: facturaCompra || undefined,
        tipoGarantia: tieneGarantia ? tipoGarantia || 'Garantía del fabricante' : undefined,
        observaciones: observaciones.trim() || existencia.observaciones,
        evidenciaImagen: evidenciaImagen.trim() || undefined,
        imagenUrl: evidenciaImagen.trim() || undefined,
        unidadesActivo: unidadesActivoActualizadas,
        lotes: lotesActualizados,
      },
      motivoCorreccion.trim(),
      user?.name || 'Administrador SIIL'
    );

    if (res.success) {
      setGuardadoExitoso(true);
      setTimeout(() => {
        setGuardadoExitoso(false);
        onClose();
      }, 1300);
    } else {
      setError(res.error || 'No se pudo guardar la modificación.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/80 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                  {existencia.id}
                </span>
                <span className="font-mono text-xs text-slate-500">
                  Clave: {existencia.productoCodigo}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 dark:bg-sky-950 text-[#0B2340]">
                  {existencia.tipoProducto}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                Modificar o Corregir Existencia en Inventario
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {guardadoExitoso ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-white">
              Corrección Guardada con Éxito
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
              La existencia física ha sido actualizada, se ha generado el asiento auditado en la bitácora Kardex y se emitió la notificación oficial al Administrador del SIIL.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Aviso de reclasificación en Catálogo Maestro */}
            <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60 flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <p className="font-bold text-sky-900 dark:text-sky-200 text-xs flex items-center gap-1.5">
                  <Boxes className="w-4 h-4 text-[#0B2340]" />
                  Producto: {existencia.productoNombre}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  ¿La clasificación o nombre del producto en el Catálogo Maestro es errónea?
                  Puedes modificarlo en el Catálogo para que se actualicen automáticamente todas las existencias.
                </p>
              </div>
              {onIrACatalogoMaestro && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onIrACatalogoMaestro();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-[#0B2340] hover:bg-sky-100 border border-sky-200 dark:border-sky-800 text-xs font-bold shrink-0 transition-colors cursor-pointer shadow-2xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Ir a Catálogo Maestro</span>
                </button>
              )}
            </div>

            {/* Fotografía del Producto — Catálogo Maestro e Identidad Visual */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[#0B2340]" />
                  Fotografía del Producto — Catálogo Maestro
                </span>
                {origenImagen === 'catalogo' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 dark:bg-sky-950 text-[#0B2340]">
                    <Check className="w-3 h-3" />
                    Sincronizada con Catálogo Maestro
                  </span>
                )}
                {origenImagen === 'personalizada' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    Imagen de existencia física
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* Visualizador de imagen */}
                <div className="w-24 h-24 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs relative group">
                  {evidenciaImagen ? (
                    <img
                      src={evidenciaImagen}
                      alt={existencia.productoNombre}
                      className="w-full h-full object-contain p-1"
                    />
                  ) : (
                    <div className="text-center p-2 text-slate-400">
                      <ImageIcon className="w-7 h-7 mx-auto mb-1 text-slate-300 dark:text-slate-600" />
                      <span className="text-[9px] font-medium block">Sin imagen</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-2 text-left w-full">
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    Esta imagen se muestra en la tabla de inventario, en el detalle técnico y en las bitácoras del producto registrado. Puedes tomar la imagen oficial del Catálogo Maestro o cargar una fotografía física del equipo o insumo.
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {prodCatalogo?.evidenciaImagen && (
                      <button
                        type="button"
                        onClick={handleTomarImagenDeCatalogo}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/60 text-[#0B2340] font-bold text-xs border border-sky-200 dark:border-sky-800 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Tomar foto de Catálogo Maestro</span>
                      </button>
                    )}

                    <input
                      ref={imagenFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => imagenFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{evidenciaImagen ? 'Cambiar fotografía' : 'Subir fotografía'}</span>
                    </button>

                    {evidenciaImagen && (
                      <button
                        type="button"
                        onClick={handleRemoverImagen}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-xs font-semibold transition-colors cursor-pointer"
                        title="Quitar fotografía"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Quitar</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bloque 1: Ubicación en Bodega y Procedencia */}
            <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[#0B2340]" />
                1. Ubicación en Bodega y Procedencia
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Selector de Bodega autorizada */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                    Tipo de Bodega Autorizada *
                  </label>
                  <select
                    value={tipoBodega}
                    onChange={(e) => setTipoBodega(e.target.value as TipoUbicacionBodega)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium"
                  >
                    {ubicacionesBodegaPermitidas.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Ubicación física interna */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                    Ubicación Física Interna *
                  </label>
                  <input
                    type="text"
                    required
                    value={ubicacionInterna}
                    onChange={(e) => setUbicacionInterna(e.target.value)}
                    placeholder="Ej. Pasillo 3 · Rack B · Nivel 2"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Selector de Proveedor (Opcional) */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                <label className="text-[10px] font-bold uppercase text-slate-700 dark:text-slate-300">
                  Proveedor de Origen (Opcional)
                </label>
                  <select
                    value={mostrarInputNuevoProveedor ? '__NUEVO__' : proveedorId}
                    onChange={handleProveedorSelectChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 rounded-xl text-slate-900 dark:text-white font-medium"
                  >
                    <option value="">-- Seleccionar de catálogo de proveedores --</option>
                    {proveedores.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre}
                      </option>
                    ))}
                    <option value="__NUEVO__">+ Registrar / Ingresar nuevo proveedor...</option>
                  </select>

                  {mostrarInputNuevoProveedor && (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Nombre comercial del nuevo proveedor..."
                        value={nuevoProveedorTexto}
                        onChange={(e) => setNuevoProveedorTexto(e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleCrearNuevoProveedor}
                        className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                      >
                        Confirmar
                      </button>
                    </div>
                  )}
                </div>

              {/* Detalle de procedencia */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                  Detalle de Procedencia o Documento de Traslado
                </label>
                <input
                  type="text"
                  value={detalleProcedencia}
                  onChange={(e) => setDetalleProcedencia(e.target.value)}
                  placeholder="Ej. Factura F-2026, Remisión R-88 o Traslado interno FCS"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Bloque 2: Datos Específicos (Activo o Insumo) */}
            {isActivo ? (
              <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#0B2340]" />
                  2. Atributos de Equipos y Activos Físicos
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Marca</label>
                    <input
                      type="text"
                      value={marca}
                      onChange={(e) => setMarca(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Modelo</label>
                    <input
                      type="text"
                      value={modelo}
                      onChange={(e) => setModelo(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">Fecha de Compra</label>
                    <input
                      type="date"
                      value={fechaCompra}
                      onChange={(e) => setFechaCompra(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                    Responsable Asignado
                  </label>
                  <input
                    type="text"
                    value={responsableGeneral}
                    onChange={(e) => setResponsableGeneral(e.target.value)}
                    placeholder="Nombre y cargo institucional del custodio"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                {/* Edición de Series Individuales */}
                {seriesUnidades.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 block">
                      Números de Serie Físicos ({seriesUnidades.length} unidades)
                    </label>
                    <div className="space-y-2 max-h-36 overflow-y-auto p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                      {seriesUnidades.map((s, idx) => (
                        <div key={s.id} className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[10px] text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950 px-2 py-1 rounded">
                            {s.id}
                          </span>
                          <input
                            type="text"
                            value={s.serie}
                            onChange={(e) => {
                              const nuevoValor = e.target.value;
                              setSeriesUnidades((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, serie: nuevoValor } : item))
                              );
                            }}
                            placeholder={`Número de serie físico #${idx + 1}`}
                            className="flex-1 px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-slate-800 dark:text-slate-200"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#0B2340]" />
                  2. Atributos de Insumo, Lote y Caducidad
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                      Número de Lote
                    </label>
                    <input
                      type="text"
                      value={numeroLote}
                      onChange={(e) => setNumeroLote(e.target.value)}
                      placeholder="Ej. LOT-2026-X"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                      Fecha de Compra
                    </label>
                    <input
                      type="date"
                      value={fechaCompra}
                      onChange={(e) => setFechaCompra(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                      Fecha de Caducidad
                    </label>
                    <input
                      type="date"
                      value={fechaCaducidad}
                      onChange={(e) => setFechaCaducidad(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Bloque: Factura Fiscal y Comprobante Digital (.pdf, .png, .jpg) */}
            <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-emerald-50/30 dark:bg-emerald-950/20">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-600" />
                Alta de Factura Fiscal & Comprobante de Compra (.pdf, .png, .jpg)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                    Número o Folio de Factura Fiscal
                  </label>
                  <input
                    type="text"
                    value={numeroFactura}
                    onChange={(e) => setNumeroFactura(e.target.value)}
                    placeholder="Ej. FAC-2026-08491"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                  <p className="text-[10.5px] text-slate-500">
                    Si ingresa el número de factura, este se visualizará directamente en la columna del inventario.
                  </p>
                </div>

                <div className="space-y-1">
                  <ArchivoAdjuntoUpload
                    archivo={facturaCompra}
                    onArchivoChange={setFacturaCompra}
                    label="Evidencia digital de factura (.pdf, .png, .jpg)"
                    subtitulo="Documento para respaldar y dar de alta la factura"
                  />
                </div>
              </div>
            </div>

            {/* Bloque 3: Motivo / Justificación Obligatoria para Auditoría y Notificación */}
            <div className="space-y-2 p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800">
              <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-200">
                <Bell className="w-4 h-4 text-amber-600" />
                <label className="text-xs font-bold uppercase tracking-wider">
                  Motivo de la Corrección y Notificación al Administrador *
                </label>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Describe detalladamente por qué se realiza esta corrección (ej. error de captura inicial en pasillo/lote, reubicación física autorizada o reclasificación). Se enviará notificación inmediata al Administrador del SIIL (Enrique Juárez Mora) y quedará registrado en la bitácora auditada.
              </p>
              <textarea
                required
                rows={2}
                value={motivoCorreccion}
                onChange={(e) => setMotivoCorreccion(e.target.value)}
                placeholder="Ej. Corrección por error de captura inicial en el número de lote y ajuste de ubicación física interna autorizada..."
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Guardar Corrección y Notificar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
