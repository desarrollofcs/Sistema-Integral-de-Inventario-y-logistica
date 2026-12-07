/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ExistenciaInventario, MovimientoInventario, ArchivoAdjuntoInventario } from '../../../types/inventario';
import { ProductoCatalogo } from '../../../types/catalogo';
import { normalizarNombreBodega } from '../../../data/inventarioInitialData';
import { VisorArchivoModal } from './VisorArchivoModal';
import {
  X,
  Boxes,
  MapPin,
  Hash,
  AlertTriangle,
  History,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  User,
  Clock,
  FileCheck,
  FileText,
  Eye,
  Shield,
  Edit3,
  Package,
} from 'lucide-react';

interface DetalleExistenciaModalProps {
  existencia: ExistenciaInventario | null;
  productoCatalogo?: ProductoCatalogo;
  movimientosAsociados: MovimientoInventario[];
  isOpen: boolean;
  onClose: () => void;
  onSolicitarBaja: (existencia: ExistenciaInventario) => void;
  onModificarExistencia?: (existencia: ExistenciaInventario) => void;
}

export const DetalleExistenciaModal: React.FC<DetalleExistenciaModalProps> = ({
  existencia,
  productoCatalogo,
  movimientosAsociados,
  isOpen,
  onClose,
  onSolicitarBaja,
  onModificarExistencia,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'unidades' | 'lotes' | 'historial'>('general');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [archivoVisor, setArchivoVisor] = useState<ArchivoAdjuntoInventario | null>(null);
  const [tituloVisor, setTituloVisor] = useState<string>('Documento de Evidencia');

  if (!isOpen || !existencia) return null;

  const isActivo = existencia.tipoProducto === 'Activo';
  const imagenProducto =
    existencia.evidenciaImagen ||
    existencia.imagenUrl ||
    productoCatalogo?.evidenciaImagen;

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            {imagenProducto ? (
              <div
                onClick={() => {
                  setArchivoVisor({
                    id: 'IMG-' + existencia.id,
                    nombre: `${existencia.productoNombre}.png`,
                    tipo: 'image/png',
                    tamano: 0,
                    dataUrl: imagenProducto,
                    fechaSubida: existencia.fechaIngreso,
                  });
                  setTituloVisor(`Fotografía: ${existencia.productoNombre}`);
                }}
                className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0 shadow-xs cursor-pointer hover:border-sky-400 transition-colors"
                title="Ampliar fotografía del producto"
              >
                <img
                  src={imagenProducto}
                  alt={existencia.productoNombre}
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-[#0B2340] text-white flex items-center justify-center shadow-xs">
                <Boxes className="w-5 h-5" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/80 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-800">
                  {existencia.productoCodigo}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {existencia.tipoProducto}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    existencia.estado === 'Disponible'
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                      : existencia.estado === 'Pendiente de baja'
                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                      : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {existencia.estado}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight mt-1">
                {existencia.productoNombre}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 flex gap-2 shrink-0 bg-white dark:bg-slate-900 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`pb-2.5 px-3 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'general'
                ? 'border-[#0B2340] text-[#0B2340] dark:text-sky-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>Ficha & Procedencia</span>
          </button>

          {isActivo && (
            <button
              type="button"
              onClick={() => setActiveTab('unidades')}
              className={`pb-2.5 px-3 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'unidades'
                  ? 'border-[#0B2340] text-[#0B2340] dark:text-sky-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Hash className="w-4 h-4" />
              <span>Unidades, Series e IDs SIIL ({existencia.unidadesActivo.length})</span>
            </button>
          )}

          {!isActivo && (
            <button
              type="button"
              onClick={() => setActiveTab('lotes')}
              className={`pb-2.5 px-3 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'lotes'
                  ? 'border-[#0B2340] text-[#0B2340] dark:text-sky-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>Lotes y Empaques ({existencia.lotes.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('historial')}
            className={`pb-2.5 px-3 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'historial'
                ? 'border-[#0B2340] text-[#0B2340] dark:text-sky-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Bitácora de Movimientos ({movimientosAsociados.length})</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* TAB 1: General & Location */}
          {activeTab === 'general' && (
            <div className="space-y-5">
              {/* Status Banner */}
              {existencia.estado === 'Pendiente de baja' && (
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <div>
                    <strong>Solicitud de baja en trámite:</strong> Esta existencia física tiene una
                    solicitud pendiente de dictamen por el Administrador SIIL.
                  </div>
                </div>
              )}

              {/* Tarjeta de Fotografía e Identidad Visual de Producto */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-4 shadow-2xs">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0 shadow-inner relative group">
                  {imagenProducto ? (
                    <>
                      <img
                        src={imagenProducto}
                        alt={existencia.productoNombre}
                        className="w-full h-full object-contain p-1.5"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setArchivoVisor({
                            id: 'IMG-' + existencia.id,
                            nombre: `${existencia.productoNombre}.png`,
                            tipo: 'image/png',
                            tamano: 0,
                            dataUrl: imagenProducto,
                            fechaSubida: existencia.fechaIngreso,
                          });
                          setTituloVisor(`Fotografía de Producto: ${existencia.productoNombre}`);
                        }}
                        className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity cursor-pointer gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Ver foto</span>
                      </button>
                    </>
                  ) : (
                    <div className="text-center p-2 text-slate-400">
                      <Package className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-1" />
                      <span className="text-[10px] block">Sin foto registrada</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Identidad Gráfica y Fotografía
                    </span>
                    {imagenProducto && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {existencia.evidenciaImagen ? 'Foto asignada en Inventario Físico' : 'Foto tomada de Catálogo Maestro'}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {existencia.productoNombre}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {imagenProducto
                      ? 'Fotografía oficial vinculada al Catálogo Maestro del SIIL para corroboración física de activos e insumos en bodega.'
                      : 'Este producto aún no cuenta con fotografía en el Catálogo Maestro. Puede agregarla modificando la existencia o el catálogo.'}
                  </p>
                </div>
              </div>

              {/* KPI Cards: Existencia vs Stock Mínimo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Existencia Física
                  </div>
                  <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white mt-1">
                    {existencia.existenciaDisponible.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {existencia.unidadMedida} ({existencia.presentacion})
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Ubicación en Bodega
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {normalizarNombreBodega(existencia.almacen)}
                  </div>
                  {existencia.proveedorNombre && (
                    <div className="text-[11px] font-bold text-amber-600 dark:text-amber-400 mt-0.5 truncate">
                      Proveedor: {existencia.proveedorNombre}
                    </div>
                  )}
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Resguardo: {existencia.ubicacion}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Responsable Asignado
                  </div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 truncate">
                    {existencia.responsableGeneral || 'Coordinación SIIL'}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-1">
                    Ingreso: {existencia.fechaIngreso}
                  </div>
                </div>
              </div>

              {/* Procedencia y Ubicación Detallada */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    <MapPin className="w-4 h-4 text-sky-500" />
                    <span>Procedencia y Ubicación de Resguardo</span>
                  </div>
                  <span className="text-[10px] text-sky-700 dark:text-sky-300 font-semibold bg-sky-50 dark:bg-sky-950 px-2 py-0.5 rounded-full border border-sky-200 dark:border-sky-800">
                    {existencia.tipoProcedencia || 'Bodega FCS'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10.5px] block">Origen / Procedencia</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {existencia.tipoProcedencia || 'Bodega FCS'}
                    </span>
                    {existencia.detalleProcedencia && (
                      <span className="text-slate-500 block text-[11px] mt-0.5">
                        {existencia.detalleProcedencia}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10.5px] block">Ubicación en Bodega</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {existencia.almacen}
                    </span>
                    {existencia.proveedorNombre && (existencia.almacen.includes('Proveedor') || existencia.tipoBodega?.includes('Proveedor')) && (
                      <span className="text-amber-700 dark:text-amber-400 font-bold block text-[11px] mt-0.5">
                        Proveedor: {existencia.proveedorNombre}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10.5px] block">Ubicación Física Interna</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {existencia.ubicacion}
                    </span>
                  </div>
                </div>

                {/* Evidencia de Existencia en Bodega (Acuse Adjunto) */}
                {existencia.acuseDocumento && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-sky-600" />
                      <div>
                        <span className="text-[10.5px] font-bold text-slate-500 uppercase block">
                          Evidencia de existencia en bodega (Acuse):
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                          {existencia.acuseDocumento.nombre} ({Math.round((Number(existencia.acuseDocumento.tamano) || 0) / 1024)} KB)
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setArchivoVisor(existencia.acuseDocumento!);
                        setTituloVisor('Acuse de Recibido / Evidencia de Existencia en Bodega');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/70 hover:bg-sky-100 border border-sky-200 dark:border-sky-800 text-[#0B2340] dark:text-sky-300 font-bold text-xs cursor-pointer transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver documento</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Datos de Compra, Factura y Garantía (Especialmente para Activos / Equipos) */}
              {(isActivo || existencia.fechaCompra || existencia.facturaCompra || existencia.tipoGarantia) && (
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      <Shield className="w-4 h-4 text-sky-600" />
                      <span>Adquisición, Factura Fiscal y Garantía</span>
                    </div>
                    <span className="text-[10px] text-sky-700 dark:text-sky-300 font-semibold bg-sky-50 dark:bg-sky-950 px-2 py-0.5 rounded-full border border-sky-200 dark:border-sky-800">
                      Respaldo Patrimonial
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 text-[10.5px] block">Fecha de Compra</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {existencia.fechaCompra || existencia.unidadesActivo[0]?.fechaCompra || 'No registrada'}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[10.5px] block">Tipo de Garantía</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {existencia.tipoGarantia || existencia.unidadesActivo[0]?.tipoGarantia || (existencia.unidadesActivo[0]?.tieneGarantia ? 'Garantía Estándar' : 'Sin póliza registrada')}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[10.5px] block">Vigencia Garantía</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {existencia.unidadesActivo[0]?.tieneGarantia || existencia.tipoGarantia
                          ? `${existencia.unidadesActivo[0]?.mesesGarantia || 12} meses (Vence: ${existencia.unidadesActivo[0]?.fechaVencimientoGarantia || 'N/D'})`
                          : 'No aplica'}
                      </span>
                    </div>
                  </div>

                  {/* Factura Adjunta */}
                  {existencia.facturaCompra && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-emerald-600" />
                        <div>
                          <span className="text-[10.5px] font-bold text-slate-500 uppercase block">
                            Copia de Factura Fiscal de Compra:
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                            {existencia.facturaCompra.nombre} ({Math.round((Number(existencia.facturaCompra.tamano) || 0) / 1024)} KB)
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setArchivoVisor(existencia.facturaCompra!);
                          setTituloVisor('Copia de Factura Fiscal / Validación de Compra');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold text-xs cursor-pointer transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver factura</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Catálogo Maestro Reference Sheet */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Definición Técnica en Catálogo Maestro</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    Producto Oficial Homologado
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10.5px] block">Categoría</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {existencia.categoria}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10.5px] block">Marca</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {existencia.marca}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10.5px] block">Modelo</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {existencia.modelo}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10.5px] block">Tipo de Control</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {existencia.tipoControl}
                    </span>
                  </div>
                </div>

                {existencia.observaciones && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700/60 leading-relaxed italic">
                    Observaciones: "{existencia.observaciones}"
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Unidades e IDs SIIL */}
          {activeTab === 'unidades' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Hash className="w-4 h-4 text-sky-500" />
                  <span>Unidades Físicas Individualizadas ({existencia.unidadesActivo.length})</span>
                </h3>
                <span className="text-xs text-slate-400">
                  Cada unidad cuenta con identificador único SIIL y número de serie
                </span>
              </div>

              {existencia.unidadesActivo.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center italic">
                  No hay unidades físicas individualizadas con ID SIIL en este registro.
                </p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto p-1">
                  {existencia.unidadesActivo.map((u) => {
                    const isDispo = u.estado === 'Disponible';
                    const isPend = u.estado === 'Pendiente de baja';

                    return (
                      <div
                        key={u.id}
                        className={`p-3 rounded-2xl border text-xs transition-all ${
                          isDispo
                            ? 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40'
                            : isPend
                            ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50/30 dark:bg-amber-950/30'
                            : 'border-rose-200 dark:border-rose-900/40 bg-rose-50/30 dark:bg-rose-950/30 opacity-75'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300">
                              {u.id}
                            </span>
                            <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                              S/N: {u.numeroSerie}
                            </span>
                            <button
                              onClick={() => copyToClipboard(u.numeroSerie)}
                              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded cursor-pointer"
                              title="Copiar número de serie"
                            >
                              {copiedText === u.numeroSerie ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isDispo
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                  : isPend
                                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                                  : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                              }`}
                            >
                              {u.estado}
                            </span>
                          </div>
                        </div>

                        <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3 text-slate-400" />
                            <span>Responsable: <strong>{u.responsableAsignado}</strong></span>
                          </span>
                          <span>•</span>
                          <span>Ingreso: {u.fechaIngreso}</span>
                          {u.fechaCompra && (
                            <>
                              <span>•</span>
                              <span className="text-slate-700 dark:text-slate-300">
                                Compra: <strong>{u.fechaCompra}</strong>
                              </span>
                            </>
                          )}
                          {u.tieneGarantia && (
                            <>
                              <span>•</span>
                              <span className="text-sky-600 dark:text-sky-400 font-semibold">
                                {u.tipoGarantia ? `${u.tipoGarantia}: ` : 'Garantía: '}
                                {u.mesesGarantia || 12}m (Vence: {u.fechaVencimientoGarantia || 'N/D'})
                              </span>
                            </>
                          )}
                          {u.facturaCompra && (
                            <>
                              <span>•</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setArchivoVisor(u.facturaCompra!);
                                  setTituloVisor(`Factura de Compra — Unidad ${u.id}`);
                                }}
                                className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline font-bold cursor-pointer"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Ver Factura</span>
                              </button>
                            </>
                          )}
                          {u.marca && (
                            <>
                              <span>•</span>
                              <span>{u.marca} {u.modelo || ''}</span>
                            </>
                          )}
                          {u.fechaBaja && (
                            <>
                              <span>•</span>
                              <span className="text-rose-600 dark:text-rose-400 font-semibold">
                                Baja: {u.fechaBaja} ({u.motivoBaja})
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB: Lotes y Empaques (Insumos) */}
          {activeTab === 'lotes' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Boxes className="w-4 h-4 text-emerald-500" />
                  <span>Lotes, Caducidades y Presentaciones ({existencia.lotes.length})</span>
                </h3>
                <span className="text-xs text-slate-400">
                  Desglose de cajas, unidades y estado de etiquetado
                </span>
              </div>

              {existencia.lotes.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center italic">
                  No hay lotes específicos registrados en esta existencia.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto p-1">
                  {existencia.lotes.map((l, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                            {l.lote}
                          </span>
                          {l.fechaCompra && (
                            <span className="font-mono text-slate-600 dark:text-slate-300 text-[11px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                              Compra: {l.fechaCompra}
                            </span>
                          )}
                          {l.fechaCaducidad && (
                            <span className="font-mono text-slate-600 dark:text-slate-300 text-[11px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                              Cad: {l.fechaCaducidad}
                            </span>
                          )}
                          {l.estado && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {l.estado}
                            </span>
                          )}
                        </div>
                        <div className="font-mono font-extrabold text-sm text-[#0B2340]">
                          {l.cantidad.toLocaleString()} unidades
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px]">
                        <div>
                          <span className="text-slate-400 block">Presentación:</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {l.tipoPresentacion || existencia.presentacion}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Desglose empaque:</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {l.cantidadCajas !== undefined ? `${l.cantidadCajas} cajas × ${l.unidadesPorCaja || 1} + ${l.unidadesSueltas || 0} sueltas` : 'Consolidado'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Etiquetado:</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300 truncate block">
                            {l.estadoEtiquetado || 'Normativo FCS'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Procedencia:</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {l.tipoProcedencia || existencia.tipoProcedencia || 'Bodega FCS'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Historial de movimientos */}
          {activeTab === 'historial' && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-4 h-4 text-slate-500" />
                <span>Bitácora Histórica de este Producto</span>
              </h3>

              {movimientosAsociados.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center italic">
                  No hay movimientos registrados para este producto en la bitácora.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
                  {movimientosAsociados.map((m) => {
                    const isEntrada = m.tipo === 'Entrada';
                    const isBaja = m.tipo === 'Baja';
                    const isSolBaja = m.tipo === 'Solicitud de baja';

                    return (
                      <div key={m.id} className="py-3 first:pt-0 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                              {m.folio}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                isEntrada
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                  : isBaja
                                  ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                                  : isSolBaja
                                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {m.tipo} ({isEntrada ? `+${m.cantidad}` : `-${m.cantidad}`})
                            </span>
                          </div>
                          <span className="font-mono text-[10.5px] text-slate-400">
                            {m.fechaHora}
                          </span>
                        </div>

                        <p className="text-slate-700 dark:text-slate-300 text-xs">
                          {m.justificacion}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-[10.5px] text-slate-400">
                          <span>Responsable: <strong>{m.responsable}</strong></span>
                          <span>Ubicación maestra: {m.almacen}</span>
                          <span>Existencia: {m.existenciaAnterior} → <strong className="text-slate-700 dark:text-slate-200">{m.existenciaPosterior}</strong></span>
                          {m.acuseDocumento && (
                            <button
                              type="button"
                              onClick={() => {
                                setArchivoVisor(m.acuseDocumento!);
                                setTituloVisor(`Acuse de Recibido — Movimiento ${m.folio}`);
                              }}
                              className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-bold cursor-pointer"
                            >
                              <FileCheck className="w-3 h-3" />
                              <span>Ver Acuse</span>
                            </button>
                          )}
                          {m.facturaCompra && (
                            <button
                              type="button"
                              onClick={() => {
                                setArchivoVisor(m.facturaCompra!);
                                setTituloVisor(`Factura de Compra — Movimiento ${m.folio}`);
                              }}
                              className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline font-bold cursor-pointer"
                            >
                              <FileText className="w-3 h-3" />
                              <span>Ver Factura</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-2">
            {existencia.existenciaDisponible > 0 && existencia.estado !== 'Baja autorizada' && (
              <button
                onClick={() => {
                  onClose();
                  onSolicitarBaja(existencia);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 border border-rose-200 dark:border-rose-900 transition-colors cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Solicitar baja</span>
              </button>
            )}

            {onModificarExistencia && (
              <button
                onClick={() => {
                  onClose();
                  onModificarExistencia(existencia);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900 border border-amber-200 dark:border-amber-800 transition-colors cursor-pointer"
                title="Corregir datos de captura, ubicación o atributos"
              >
                <Edit3 className="w-4 h-4 text-amber-600" />
                <span>Corregir datos de captura</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>

      {/* Visor de Documentos Digitales */}
      <VisorArchivoModal
        archivo={archivoVisor}
        titulo={tituloVisor}
        onClose={() => setArchivoVisor(null)}
      />
    </div>
  );
};
