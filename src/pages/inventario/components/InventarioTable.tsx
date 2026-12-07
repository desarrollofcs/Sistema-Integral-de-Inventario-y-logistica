/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { ExistenciaInventario, EstadoExistencia } from '../../../types/inventario';
import { useCatalogo } from '../../../context/CatalogoContext';
import {
  Search,
  Eye,
  AlertTriangle,
  XCircle,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Boxes,
  RotateCcw,
  PlusCircle,
  User,
  Clock,
  ShieldAlert,
  Truck,
  FileCheck,
  FileText,
  Edit3,
  Package,
  Tag,
  Building2,
  Filter,
  X,
  MoreHorizontal,
} from 'lucide-react';
import { UBICACIONES_BODEGA_PERMITIDAS, normalizarNombreBodega } from '../../../data/inventarioInitialData';

const COLS = 'grid-cols-[minmax(0,2.4fr)_minmax(0,1.8fr)_minmax(0,1.5fr)_88px_minmax(0,1.3fr)_minmax(0,1.3fr)_44px]';

const TIPO_CLS: Record<string, string> = {
  Activo: 'bg-[#E8F2FA] text-[#0B2340] dark:bg-[#4FA0FF]/15 dark:text-[#8EC5FF]',
  Insumo: 'bg-[#E3F4F1] text-[#00695F] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]',
  Consumible: 'bg-[#FFF4E0] text-[#8A5300] dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E]',
  Conjunto: 'bg-[#EFEAFB] text-[#5B3FB0] dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]',
};

interface InventarioTableProps {
  existencias: ExistenciaInventario[];
  almacenes: string[];
  onSelectExistencia: (item: ExistenciaInventario) => void;
  onRegistrarIngreso: () => void;
  onSolicitarBaja: (item: ExistenciaInventario) => void;
  onModificarExistencia?: (item: ExistenciaInventario) => void;
}

export const InventarioTable: React.FC<InventarioTableProps> = ({
  existencias,
  almacenes,
  onSelectExistencia,
  onRegistrarIngreso,
  onSolicitarBaja,
  onModificarExistencia,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProducto, setSelectedProducto] = useState<string>('all');
  const [selectedAlmacen, setSelectedAlmacen] = useState<string>('all');
  const [selectedTipo, setSelectedTipo] = useState<string>('all');
  const [selectedEstado, setSelectedEstado] = useState<string>('all');
  const [selectedFactura, setSelectedFactura] = useState<string>('all');
  const [pageSize, setPageSize] = useState<number | 'all'>(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [menuId, setMenuId] = useState<string | null>(null);

  const { productos: catalogoProductos } = useCatalogo();

  // Mapeo dinámico de imágenes del Catálogo Maestro para asegurar visualización en cada producto registrado
  const catalogoMap = useMemo(() => {
    const map = new Map<string, { imagen?: string; idCvp?: string }>();
    catalogoProductos.forEach((p) => {
      if (p.id) map.set(p.id, { imagen: p.evidenciaImagen, idCvp: p.idCvp });
      if (p.codigoOriginal) map.set(p.codigoOriginal, { imagen: p.evidenciaImagen, idCvp: p.idCvp });
      if (p.idProducto) map.set(p.idProducto, { imagen: p.evidenciaImagen, idCvp: p.idCvp });
      if (p.nombreEstandarizado) map.set(p.nombreEstandarizado.toLowerCase(), { imagen: p.evidenciaImagen, idCvp: p.idCvp });
    });
    return map;
  }, [catalogoProductos]);

  // Lista única de productos presentes en el inventario para el filtro directo
  const productosDisponibles = useMemo(() => {
    const mapa = new Map<string, { nombre: string; codigo: string; categoria: string }>();
    existencias.forEach((item) => {
      if (item.productoNombre && !mapa.has(item.productoNombre)) {
        mapa.set(item.productoNombre, {
          nombre: item.productoNombre,
          codigo: item.productoCodigo,
          categoria: item.categoria,
        });
      }
    });
    return Array.from(mapa.values()).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [existencias]);

  // Filtrado compuesto con los 4 filtros (Producto, Tipo, Bodega, Estado) + Buscador directo
  const filteredItems = useMemo(() => {
    return existencias.filter((item) => {
      // 1. Filtro de Producto
      if (
        selectedProducto !== 'all' &&
        item.productoNombre !== selectedProducto &&
        item.productoCodigo !== selectedProducto
      ) {
        return false;
      }

      // 2. Filtro de Bodega
      if (
        selectedAlmacen !== 'all' &&
        normalizarNombreBodega(item.almacen).toLowerCase() !== selectedAlmacen.toLowerCase()
      ) {
        return false;
      }

      // 3. Filtro de Tipo
      if (selectedTipo !== 'all' && item.tipoProducto !== selectedTipo) {
        return false;
      }

      // 4. Filtro de Estado
      if (selectedEstado !== 'all' && item.estado !== selectedEstado) {
        return false;
      }

      // 5. Filtro de Factura / Evidencia
      const tieneFactura = Boolean(
        item.numeroFactura ||
        item.facturaCompra?.id ||
        item.facturaCompra?.nombre ||
        item.facturaCompra?.url ||
        item.facturaCompra?.dataUrl ||
        item.unidadesActivo.some(u => u.facturaCompra || u.numeroFactura)
      );

      if (selectedFactura !== 'all') {
        if (selectedFactura === 'con_factura' && !tieneFactura) return false;
        if (selectedFactura === 'pendiente' && tieneFactura) return false;
      }

      // 6. Buscador directo
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesName = item.productoNombre.toLowerCase().includes(query);
        const matchesCodigo = item.productoCodigo.toLowerCase().includes(query);
        const matchesAlmacen = item.almacen.toLowerCase().includes(query);
        const matchesUbicacion = item.ubicacion.toLowerCase().includes(query);
        const matchesResponsable = (item.responsableGeneral || '').toLowerCase().includes(query);
        const matchesProveedor = (item.proveedorNombre || '').toLowerCase().includes(query);
        const matchesCategoria = (item.categoria || '').toLowerCase().includes(query);
        const matchesSubcategoria = (item.subcategoria || '').toLowerCase().includes(query);
        const matchesNumFactura = (item.numeroFactura || '').toLowerCase().includes(query) ||
          (item.facturaCompra?.nombre || '').toLowerCase().includes(query);

        // Check in units SIIL IDs or serials
        const matchesUnit = item.unidadesActivo.some(
          (u) =>
            u.id.toLowerCase().includes(query) ||
            u.numeroSerie.toLowerCase().includes(query) ||
            u.responsableAsignado.toLowerCase().includes(query) ||
            (u.numeroFactura || '').toLowerCase().includes(query)
        );

        // Check in lotes
        const matchesLote = item.lotes.some((l) => l.lote.toLowerCase().includes(query));

        if (
          !matchesName &&
          !matchesCodigo &&
          !matchesAlmacen &&
          !matchesUbicacion &&
          !matchesResponsable &&
          !matchesUnit &&
          !matchesProveedor &&
          !matchesCategoria &&
          !matchesSubcategoria &&
          !matchesLote &&
          !matchesNumFactura
        ) {
          return false;
        }
      }

      return true;
    });
  }, [existencias, selectedProducto, selectedAlmacen, selectedTipo, selectedEstado, selectedFactura, searchTerm]);

  // Reset pagination on filter change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedProducto, selectedAlmacen, selectedTipo, selectedEstado, selectedFactura, pageSize]);

  // Pagination calculations
  const totalItems = filteredItems.length;
  const isAllPages = pageSize === 'all';
  const effectivePageSize = isAllPages ? totalItems || 1 : (pageSize as number);
  const totalPages = isAllPages ? 1 : Math.ceil(totalItems / effectivePageSize) || 1;
  const startItemIndex = totalItems === 0 ? 0 : (currentPage - 1) * effectivePageSize + 1;
  const endItemIndex = isAllPages ? totalItems : Math.min(currentPage * effectivePageSize, totalItems);

  const paginatedItems = useMemo(() => {
    if (isAllPages) return filteredItems;
    const start = (currentPage - 1) * effectivePageSize;
    return filteredItems.slice(start, start + effectivePageSize);
  }, [filteredItems, isAllPages, currentPage, effectivePageSize]);

  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
      selectedProducto !== 'all' ||
      selectedAlmacen !== 'all' ||
      selectedTipo !== 'all' ||
      selectedEstado !== 'all' ||
      selectedFactura !== 'all'
  );

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedProducto('all');
    setSelectedAlmacen('all');
    setSelectedTipo('all');
    setSelectedEstado('all');
    setSelectedFactura('all');
  };

  const getEstadoBadge = (estado: EstadoExistencia) => {
    switch (estado) {
      case 'Disponible':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Disponible</span>
          </span>
        );
      case 'Pendiente de baja':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <Clock className="w-3 h-3 text-amber-600 shrink-0" />
            <span>Pendiente de baja</span>
          </span>
        );
      case 'Baja autorizada':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            <ShieldAlert className="w-3 h-3 text-rose-500 shrink-0" />
            <span>Baja autorizada</span>
          </span>
        );
      case 'Sin existencias':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            <XCircle className="w-3 h-3 text-slate-400 shrink-0" />
            <span>Sin existencias</span>
          </span>
        );
      case 'Inactivo':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
            <span>Inactivo</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Buscador directo y Filtros sobre Producto, Tipo, Bodega, Estado */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-3.5">
        {/* 1. Buscador directo */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscador directo: escriba nombre de producto, clave CVP, serie, ID SIIL, ubicación o proveedor..."
            className="w-full pl-10 pr-9 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2340] focus:bg-white dark:focus:bg-slate-800 transition-all shadow-2xs"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
              title="Borrar texto de búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 2. Filtros estructurados sobre Producto, Tipo, Bodega, Estado, Factura */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Filtro: Producto */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-[#0B2340]" />
              <span>Producto</span>
            </label>
            <select
              value={selectedProducto}
              onChange={(e) => setSelectedProducto(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2340] transition-all cursor-pointer font-medium"
            >
              <option value="all">Todos los productos ({productosDisponibles.length})</option>
              {productosDisponibles.map((p) => (
                <option key={p.nombre} value={p.nombre}>
                  {p.codigo ? `${p.codigo} · ` : ''}{p.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro: Tipo */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Tipo</span>
            </label>
            <select
              value={selectedTipo}
              onChange={(e) => setSelectedTipo(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2340] transition-all cursor-pointer font-medium"
            >
              <option value="all">Todos los tipos</option>
              <option value="Activo">Activo (con ID SIIL)</option>
              <option value="Insumo">Insumo / Consumible</option>
              <option value="Consumible">Consumible</option>
              <option value="Conjunto">Conjunto</option>
            </select>
          </div>

          {/* Filtro: Bodega */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Bodega</span>
            </label>
            <select
              value={selectedAlmacen}
              onChange={(e) => setSelectedAlmacen(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2340] transition-all cursor-pointer font-medium"
            >
              <option value="all">Todas las bodegas ({UBICACIONES_BODEGA_PERMITIDAS.length})</option>
              {UBICACIONES_BODEGA_PERMITIDAS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro: Estado */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Estado</span>
            </label>
            <select
              value={selectedEstado}
              onChange={(e) => setSelectedEstado(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2340] transition-all cursor-pointer font-medium"
            >
              <option value="all">Todos los estados</option>
              <option value="Disponible">Disponible</option>
              <option value="Pendiente de baja">Pendiente de baja</option>
              <option value="Baja autorizada">Baja autorizada</option>
              <option value="Sin existencias">Sin existencias</option>
            </select>
          </div>

          {/* Filtro: Factura / Evidencia */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Factura / Evidencia</span>
            </label>
            <select
              value={selectedFactura}
              onChange={(e) => setSelectedFactura(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2340] transition-all cursor-pointer font-medium"
            >
              <option value="all">Todas las existencias</option>
              <option value="con_factura">✓ Con factura dada de alta</option>
              <option value="pendiente">⚠️ Pendiente dar de alta factura</option>
            </select>
          </div>
        </div>

        {/* Resumen de resultados, Chips de filtros activos y Selector de Paginación */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Mostrando <strong className="text-slate-800 dark:text-white font-mono">{filteredItems.length}</strong> de{' '}
              <strong className="text-slate-800 dark:text-white font-mono">{existencias.length}</strong> existencias físicas
            </span>

            {/* Chips de filtros activos */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-1.5 ml-1">
                {selectedProducto !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300">
                    <span>Producto: {selectedProducto}</span>
                    <button
                      onClick={() => setSelectedProducto('all')}
                      className="hover:text-rose-600"
                      title="Quitar filtro"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedTipo !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300">
                    <span>Tipo: {selectedTipo}</span>
                    <button
                      onClick={() => setSelectedTipo('all')}
                      className="hover:text-rose-600"
                      title="Quitar filtro"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedAlmacen !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                    <span className="truncate max-w-[120px]">Bodega: {selectedAlmacen}</span>
                    <button
                      onClick={() => setSelectedAlmacen('all')}
                      className="hover:text-rose-600"
                      title="Quitar filtro"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedEstado !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                    <span>Estado: {selectedEstado}</span>
                    <button
                      onClick={() => setSelectedEstado('all')}
                      className="hover:text-rose-600"
                      title="Quitar filtro"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedFactura !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
                    <span>{selectedFactura === 'con_factura' ? 'Con Factura' : 'Pendiente Factura'}</span>
                    <button
                      onClick={() => setSelectedFactura('all')}
                      className="hover:text-rose-600"
                      title="Quitar filtro"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {searchTerm && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                    <span className="truncate max-w-[100px]">Texto: "{searchTerm}"</span>
                    <button
                      onClick={() => setSearchTerm('')}
                      className="hover:text-rose-600"
                      title="Quitar búsqueda"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                <button
                  onClick={clearFilters}
                  className="text-xs text-[#0B2340] dark:text-sky-400 font-semibold hover:underline flex items-center gap-1 ml-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restablecer</span>
                </button>
              </div>
            )}
          </div>

          {/* Selector de tamaño de página */}
          <div className="flex items-center gap-2">
            <span className="text-[11px]">Mostrar</span>
            <select
              value={pageSize}
              onChange={(e) => {
                const val = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10);
                setPageSize(val);
              }}
              className="px-2.5 py-1 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-[#0B2340] cursor-pointer font-medium"
            >
              <option value={10}>10 por página</option>
              <option value={20}>20 por página</option>
              <option value={30}>30 por página</option>
              <option value={50}>50 por página</option>
              <option value={100}>100 por página</option>
              <option value="all">Todos los registros</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <div role="table" aria-label="Existencias por bodega" className="min-w-[1040px] text-[13px] text-slate-700">
            <div role="row" className={`grid ${COLS} gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:bg-[#0D2A47]`}>
              <span role="columnheader">Producto</span>
              <span role="columnheader">Bodega y ubicación</span>
              <span role="columnheader">Identificadores</span>
              <span role="columnheader" className="text-right">Existencia</span>
              <span role="columnheader">Factura / evidencia</span>
              <span role="columnheader">Estado y responsable</span>
              <span role="columnheader" className="sr-only">Acciones</span>
            </div>

            {paginatedItems.length === 0 ? (
              <div className="py-16 text-center">
                <div className="max-w-md mx-auto space-y-3">
                  <div className="w-14 h-14 rounded-3xl bg-[#E8F2FA] text-[#0B2340] flex items-center justify-center mx-auto dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">
                    <Boxes className="w-7 h-7" />
                  </div>
                  <h4 className="siil-display text-base text-slate-900">
                    {existencias.length === 0
                      ? 'Aún no hay existencias registradas'
                      : 'No se encontraron existencias con los filtros seleccionados.'}
                  </h4>
                  <p className="text-[13px] text-slate-500 leading-relaxed">
                    {existencias.length === 0
                      ? 'El módulo de Inventario inicia transparente y sin existencias ficticias. Registra un ingreso físico para vincular insumos activos del Catálogo Maestro.'
                      : 'Ajusta los términos de búsqueda o restablece los criterios de filtro para visualizar existencias disponibles.'}
                  </p>
                  {existencias.length === 0 ? (
                    <button type="button" onClick={onRegistrarIngreso} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0B2340] px-5 text-sm font-bold text-white hover:bg-[#14365C] dark:bg-[#0B2340] cursor-pointer">
                      <PlusCircle className="w-4 h-4" />
                      Registrar ingreso o alta
                    </button>
                  ) : (
                    <button type="button" onClick={clearFilters} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                      <RotateCcw className="w-4 h-4" />
                      Restablecer filtros
                    </button>
                  )}
                </div>
              </div>
            ) : (
              paginatedItems.map((item) => {
                const isActivo = item.tipoProducto === 'Activo';
                const unidadesCount = item.unidadesActivo.length;
                const primerIdSiil = item.unidadesActivo[0]?.id;
                const imagenProducto =
                  item.evidenciaImagen ||
                  item.imagenUrl ||
                  catalogoMap.get(item.productoId)?.imagen ||
                  catalogoMap.get(item.productoCodigo)?.imagen ||
                  catalogoMap.get(item.productoNombre.toLowerCase())?.imagen;

                const numFactura =
                  item.numeroFactura ||
                  item.unidadesActivo.find((u) => u.numeroFactura)?.numeroFactura ||
                  (item.facturaCompra?.nombre
                    ? item.facturaCompra.nombre.match(/FAC-[A-Z0-9-]+/i)?.[0] || item.facturaCompra.nombre
                    : '') ||
                  '';

                const tieneFactura = Boolean(
                  item.numeroFactura ||
                    item.facturaCompra?.id ||
                    item.facturaCompra?.nombre ||
                    item.facturaCompra?.url ||
                    item.facturaCompra?.dataUrl ||
                    item.unidadesActivo.some((u) => u.facturaCompra || u.numeroFactura)
                );
                const puedeBaja = item.existenciaDisponible > 0 && item.estado !== 'Baja autorizada';
                const menuAbierto = menuId === item.id;

                return (
                  <div
                    role="row"
                    key={item.id}
                    className={`grid ${COLS} items-center gap-4 border-b border-slate-100 px-5 py-4 transition-colors hover:bg-[#F7FAFC] dark:border-white/5 dark:hover:bg-white/5`}
                  >
                    {/* Producto */}
                    <div role="cell" className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectExistencia(item)}
                        aria-label={`Ver detalle de ${item.productoNombre}`}
                        className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-slate-200 bg-[#E8F2FA] cursor-pointer hover:border-[#0B2340] dark:bg-[#143A5E]"
                      >
                        {imagenProducto ? (
                          <img src={imagenProducto} alt="" className="h-full w-full object-contain p-0.5" />
                        ) : isActivo ? (
                          <Package className="h-5 w-5 text-[#0B2340] dark:text-[#8FBFE3]" aria-hidden="true" />
                        ) : (
                          <Boxes className="h-5 w-5 text-[#14365C] dark:text-[#8FBFE3]" aria-hidden="true" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onSelectExistencia(item)}
                          className="-my-1 py-1 text-left text-sm font-bold leading-tight text-slate-900 hover:text-[#0B2340] dark:hover:text-[#8FBFE3] cursor-pointer"
                        >
                          {item.productoNombre}
                        </button>
                        <p className="truncate text-xs text-slate-500" title={[item.categoria, item.subcategoria].filter(Boolean).join(' · ')}>
                          {[item.categoria, item.subcategoria].filter(Boolean).join(' · ')}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] font-semibold text-[#0B2340] dark:text-[#8EC5FF]">{item.productoCodigo}</span>
                          <span className={`rounded-full px-2 py-px text-[11px] font-bold ${TIPO_CLS[item.tipoProducto as string] || TIPO_CLS.Insumo}`}>
                            {item.tipoProducto}
                          </span>
                          {imagenProducto && (
                            <span className="rounded-full bg-[#E3F4F1] px-2 py-px text-[10px] font-bold text-[#00695F] dark:bg-[#0B2340]/15 dark:text-[#8FBFE3]">Foto catálogo</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bodega y ubicación */}
                    <div role="cell" className="min-w-0">
                      <p className="text-sm font-bold text-slate-900">{normalizarNombreBodega(item.almacen)}</p>
                      <p className="flex items-center gap-1 truncate text-xs text-slate-500" title={`Ubicación física interna: ${item.ubicacion}`}>
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.ubicacion}</span>
                      </p>
                      {item.proveedorNombre && (
                        <p className="flex items-center gap-1 truncate text-xs font-semibold text-[#8A5300] dark:text-[#F6CE7E]" title={`Proveedor: ${item.proveedorNombre}`}>
                          <Truck className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.proveedorNombre}</span>
                        </p>
                      )}
                      {item.acuseDocumento && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E8F2FA] px-2 py-px text-[11px] font-bold text-[#0B2340] dark:bg-[#4FA0FF]/15 dark:text-[#8EC5FF]" title={`Acuse de recibido: ${item.acuseDocumento.nombre}`}>
                          <FileCheck className="h-3 w-3" aria-hidden="true" />
                          Acuse en bodega
                        </span>
                      )}
                    </div>

                    {/* Identificadores */}
                    <div role="cell" className="min-w-0">
                      {isActivo && unidadesCount > 0 ? (
                        <>
                          <span className="inline-block max-w-full truncate rounded-lg bg-[#E8F2FA] px-2 py-0.5 font-mono text-xs font-semibold text-[#0B2340] dark:bg-[#4FA0FF]/15 dark:text-[#8EC5FF]">
                            {primerIdSiil}
                            {unidadesCount > 1 ? ` +${unidadesCount - 1}` : ''}
                          </span>
                          <p className="mt-1 truncate font-mono text-[11px] text-slate-500" title={item.unidadesActivo[0]?.numeroSerie}>
                            S/N {item.unidadesActivo[0]?.numeroSerie}
                          </p>
                        </>
                      ) : item.lotes.length > 0 ? (
                        <span className="font-mono text-xs text-slate-700">Lote {item.lotes[0].lote}</span>
                      ) : (
                        <span className="text-xs italic text-slate-500">Control por volumen</span>
                      )}
                    </div>

                    {/* Existencia */}
                    <div role="cell" className="text-right">
                      <p className="siil-display text-xl leading-none text-slate-900">{item.existenciaDisponible.toLocaleString('es-MX')}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.unidadMedida}</p>
                    </div>

                    {/* Factura / evidencia */}
                    <div role="cell" className="min-w-0">
                      {tieneFactura ? (
                        <button
                          type="button"
                          onClick={() => onSelectExistencia(item)}
                          title={`Factura dada de alta: ${numFactura || 'Comprobante fiscal'}${item.facturaCompra?.nombre ? ` (${item.facturaCompra.nombre})` : ''}`}
                          className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#E3F4F1] px-2.5 py-1 text-xs font-bold text-[#00695F] hover:brightness-95 dark:bg-[#0B2340]/15 dark:text-[#8FBFE3] cursor-pointer"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate font-mono">{numFactura || 'Factura registrada'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => (onModificarExistencia ? onModificarExistencia(item) : onSelectExistencia(item))}
                          title="Factura o comprobante pendiente. Haga clic para dar de alta o adjuntar evidencia en .pdf, .png o .jpg"
                          className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#FFF4E0] px-2.5 py-1 text-xs font-bold text-[#8A5300] hover:brightness-95 dark:bg-[#F5B43C]/15 dark:text-[#F6CE7E] cursor-pointer"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">Pendiente de factura</span>
                        </button>
                      )}
                    </div>

                    {/* Estado y responsable */}
                    <div role="cell" className="min-w-0">
                      {getEstadoBadge(item.estado)}
                      <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500" title={item.responsableGeneral || 'Coordinación SIIL'}>
                        <User className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.responsableGeneral || 'Coordinación SIIL'}</span>
                      </p>
                    </div>

                    {/* Acciones */}
                    <div
                      role="cell"
                      className="relative flex justify-end"
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node)) setMenuId(null);
                      }}
                    >
                      <button
                        type="button"
                        aria-label={`Acciones para ${item.productoNombre}`}
                        aria-haspopup="menu"
                        aria-expanded={menuAbierto}
                        onClick={() => setMenuId(menuAbierto ? null : item.id)}
                        className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                      {menuAbierto && (
                        <div role="menu" className="absolute right-0 top-11 z-20 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl dark:bg-[#10304F]">
                          <button role="menuitem" type="button" onClick={() => { setMenuId(null); onSelectExistencia(item); }} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13px] font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer">
                            <Eye className="h-4 w-4 text-[#0B2340] dark:text-[#8FBFE3]" aria-hidden="true" /> Ver detalle e historial
                          </button>
                          {onModificarExistencia && (
                            <button role="menuitem" type="button" onClick={() => { setMenuId(null); onModificarExistencia(item); }} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13px] font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer">
                              <Edit3 className="h-4 w-4 text-[#8A5300] dark:text-[#F6CE7E]" aria-hidden="true" /> Corregir datos
                            </button>
                          )}
                          {puedeBaja && (
                            <button role="menuitem" type="button" onClick={() => { setMenuId(null); onSolicitarBaja(item); }} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13px] font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10 cursor-pointer">
                              <ShieldAlert className="h-4 w-4" aria-hidden="true" /> Solicitar baja
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Pagination Bar */}
        {totalItems > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between p-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-xs text-slate-500 dark:text-slate-400 gap-3">
            <div className="flex items-center gap-2">
              <span>
                Mostrando <strong className="text-slate-800 dark:text-white font-mono">{startItemIndex}</strong> - <strong className="text-slate-800 dark:text-white font-mono">{endItemIndex}</strong> de <strong className="text-slate-800 dark:text-white font-mono">{totalItems}</strong> existencias
              </span>
              {!isAllPages && totalPages > 1 && (
                <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">
                  • Página <strong className="text-slate-700 dark:text-slate-300 font-mono">{currentPage}</strong> de <strong className="text-slate-700 dark:text-slate-300 font-mono">{totalPages}</strong>
                </span>
              )}
            </div>

            {!isAllPages && totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Anterior</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setCurrentPage(num)}
                    className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold transition-all cursor-pointer ${
                      currentPage === num
                        ? 'bg-[#0B2340] text-white shadow-2xs font-bold'
                        : 'hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {num}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200"
                  aria-label="Página siguiente"
                >
                  <span className="hidden md:inline">Siguiente</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
