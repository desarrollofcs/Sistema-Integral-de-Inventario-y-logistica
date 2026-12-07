/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { ProductoCatalogo } from '../../../types/catalogo';
import { ProductVisual } from './ProductVisual';
import {
  Laptop,
  HeartPulse,
  Package,
  Layers,
  FileSpreadsheet,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreVertical,
  Plus,
  Info,
  X,
  Edit3,
  Copy,
  Trash2,
  Tag,
  FileText,
  ArrowUpDown,
  Camera,
} from 'lucide-react';

interface CatalogoTableProps {
  productos: ProductoCatalogo[];
  onSelectProducto?: (producto: ProductoCatalogo) => void;
  onViewProducto?: (producto: ProductoCatalogo) => void;
  onRequestBaja: (producto: ProductoCatalogo) => void;
  onEditProducto?: (producto: ProductoCatalogo) => void;
  onDuplicateProducto?: (producto: ProductoCatalogo) => void;
  onOpenAddProduct?: () => void;
  onOpenImportar?: () => void;
  onExportar?: () => void;
  isAdmin?: boolean;
  initialEstadoFilter?: string;
}

type SortColumn =
  | 'categoria'
  | 'subcategoria'
  | 'nombreEstandarizado'
  | 'id'
  | 'tipoProducto'
  | 'estado'
  | 'fechaActualizacion';

// Icono según la categoría
const CategoryIcon: React.FC<{ categoria: string; className?: string }> = ({
  categoria,
  className = 'w-4 h-4',
}) => {
  const norm = categoria.toLowerCase();
  if (norm.includes('tecnolog') || norm.includes('cómputo')) {
    return <Laptop className={className} />;
  }
  if (norm.includes('médic') || norm.includes('salud') || norm.includes('diagnóstic')) {
    return <HeartPulse className={className} />;
  }
  if (norm.includes('impres') || norm.includes('oficina') || norm.includes('mobiliario')) {
    return <Printer className={className} />;
  }
  if (norm.includes('material') || norm.includes('papelería')) {
    return <Layers className={className} />;
  }
  return <Package className={className} />;
};

export const CatalogoTable: React.FC<CatalogoTableProps> = ({
  productos,
  onSelectProducto,
  onViewProducto,
  onRequestBaja,
  onEditProducto,
  onDuplicateProducto,
  onOpenAddProduct,
  onOpenImportar,
  onExportar,
  isAdmin = true,
  initialEstadoFilter = 'TODOS',
}) => {
  // Filtros de combos principales
  const [filtroCategoria, setFiltroCategoria] = useState<string>('TODAS');
  const [filtroSubcategoria, setFiltroSubcategoria] = useState<string>('TODAS');
  const [filtroEstado, setFiltroEstado] = useState<string>(initialEstadoFilter);

  // Paginación: 10, 20, 30, 50, 100 o todo
  const [pageSize, setPageSize] = useState<number | 'todo'>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Ordenamiento
  const [sortColumn, setSortColumn] = useState<SortColumn>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Producto seleccionado para el panel lateral de detalle
  const [selectedProductId, setSelectedProductId] = useState<string>(
    productos[0]?.id || ''
  );
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(true);

  // Menú contextual desplegable de acciones por fila
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);

  // Si cambia el filtro inicial externamente
  useEffect(() => {
    if (initialEstadoFilter) {
      setFiltroEstado(initialEstadoFilter);
      setCurrentPage(1);
    }
  }, [initialEstadoFilter]);

  // Selección inicial si no hay o si cambia la lista
  useEffect(() => {
    if (productos.length > 0 && !selectedProductId) {
      setSelectedProductId(productos[0].id);
    }
  }, [productos, selectedProductId]);

  // Opciones de categorías
  const categorias = useMemo(() => {
    return Array.from(new Set(productos.map((p) => p.categoria)))
      .filter(Boolean)
      .sort();
  }, [productos]);

  // Opciones de subcategorías dependientes
  const subcategorias = useMemo(() => {
    let prods = productos;
    if (filtroCategoria !== 'TODAS') {
      prods = prods.filter((p) => p.categoria === filtroCategoria);
    }
    return Array.from(new Set(prods.map((p) => p.subcategoria)))
      .filter(Boolean)
      .sort();
  }, [productos, filtroCategoria]);

  // Manejo de cambio de categoría
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFiltroCategoria(e.target.value);
    setFiltroSubcategoria('TODAS');
    setCurrentPage(1);
  };

  // Limpiar todos los filtros
  const handleLimpiarFiltros = () => {
    setFiltroCategoria('TODAS');
    setFiltroSubcategoria('TODAS');
    setFiltroEstado('TODOS');
    setCurrentPage(1);
  };

  // Manejo de ordenamiento
  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  // Filtrado y ordenamiento
  const productosFiltrados = useMemo(() => {
    return productos
      .filter((p) => {
        if (filtroCategoria !== 'TODAS' && p.categoria !== filtroCategoria) {
          return false;
        }
        if (filtroSubcategoria !== 'TODAS' && p.subcategoria !== filtroSubcategoria) {
          return false;
        }
        if (filtroEstado !== 'TODOS') {
          if (filtroEstado === 'En revisión') {
            if (p.estado !== 'Pendiente de Definición' && (p.estado as any) !== 'En revisión') {
              return false;
            }
          } else if (p.estado !== filtroEstado) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        let valA: string = '';
        let valB: string = '';

        if (sortColumn === 'categoria') {
          valA = a.categoria || '';
          valB = b.categoria || '';
        } else if (sortColumn === 'subcategoria') {
          valA = a.subcategoria || '';
          valB = b.subcategoria || '';
        } else if (sortColumn === 'nombreEstandarizado') {
          valA = a.nombreEstandarizado || '';
          valB = b.nombreEstandarizado || '';
        } else if (sortColumn === 'id') {
          valA = a.id || '';
          valB = b.id || '';
        } else if (sortColumn === 'tipoProducto') {
          valA = a.tipoProducto || '';
          valB = b.tipoProducto || '';
        } else if (sortColumn === 'estado') {
          valA = a.estado || '';
          valB = b.estado || '';
        } else if (sortColumn === 'fechaActualizacion') {
          valA = a.fechaActualizacion || a.fechaCreacion || '';
          valB = b.fechaActualizacion || b.fechaCreacion || '';
        }

        const comp = valA.localeCompare(valB, 'es', { numeric: true, sensitivity: 'base' });
        return sortDirection === 'asc' ? comp : -comp;
      });
  }, [productos, filtroCategoria, filtroSubcategoria, filtroEstado, sortColumn, sortDirection]);

  // Paginación
  const totalResultados = productosFiltrados.length;
  const effectivePageSize = pageSize === 'todo' ? (totalResultados || 1) : pageSize;
  const totalPages = Math.max(1, Math.ceil(totalResultados / (typeof effectivePageSize === 'number' ? effectivePageSize : 1)));

  const paginatedProductos = useMemo(() => {
    if (pageSize === 'todo') return productosFiltrados;
    const startIndex = (currentPage - 1) * effectivePageSize;
    return productosFiltrados.slice(startIndex, startIndex + effectivePageSize);
  }, [productosFiltrados, currentPage, effectivePageSize, pageSize]);

  // Producto activo para el panel lateral de detalle
  const activeProduct = useMemo(() => {
    return (
      productos.find((p) => p.id === selectedProductId) ||
      paginatedProductos[0] ||
      productos[0] ||
      null
    );
  }, [productos, selectedProductId, paginatedProductos]);

  const handleSelectProduct = (p: ProductoCatalogo) => {
    setSelectedProductId(p.id);
    setIsDetailOpen(true);
    if (onSelectProducto) {
      onSelectProducto(p);
    }
  };

  // Badge de tipo de producto homologado (Activo, Insumo, Consumible, Conjunto)
  const getTipoBadge = (tipo: string) => {
    const t = (tipo || '').toLowerCase();
    if (t === 'activo' || t.includes('bien') || t.includes('tecnológic') || t.includes('equipo')) {
      return { label: 'Activo', isBien: true, colorClass: 'bg-sky-100 text-sky-800 border-sky-200/80' };
    }
    if (t === 'insumo' || t.includes('reactivo')) {
      return { label: 'Insumo', isBien: false, colorClass: 'bg-emerald-100 text-emerald-800 border-emerald-200/80' };
    }
    if (t === 'consumible' || t.includes('material') || t.includes('impreso')) {
      return { label: 'Consumible', isBien: false, colorClass: 'bg-amber-100 text-amber-800 border-amber-200/80' };
    }
    if (t === 'conjunto' || t.includes('kit')) {
      return { label: 'Conjunto', isBien: true, colorClass: 'bg-purple-100 text-purple-800 border-purple-200/80' };
    }
    return { label: tipo, isBien: false, colorClass: 'bg-slate-100 text-slate-700 border-slate-200' };
  };

  // Formato institucional de fecha
  const formatFecha = (fechaStr?: string) => {
    if (!fechaStr) return '14 ene 2026 10:24 h';
    try {
      const d = new Date(fechaStr);
      if (isNaN(d.getTime())) return fechaStr;
      const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
      const dia = String(d.getDate()).padStart(2, '0');
      const mes = meses[d.getMonth()];
      const anio = d.getFullYear();
      return `${dia} ${mes} ${anio} 10:24 h`;
    } catch {
      return fechaStr;
    }
  };

  // Etiquetas generadas automáticamente según el producto
  const etiquetasProducto = useMemo(() => {
    if (!activeProduct) return [];
    const list: string[] = [];
    const normNom = activeProduct.nombreEstandarizado.toLowerCase();
    const normCat = activeProduct.categoria.toLowerCase();

    if (normCat.includes('tecnolog') || normNom.includes('laptop')) {
      list.push('Cómputo', 'Portátil', 'Uso administrativo');
    } else if (normCat.includes('médic') || normNom.includes('mido')) {
      list.push('Equipo médico', 'Diagnóstico', 'MIDO');
    } else if (normNom.includes('lanceta') || normNom.includes('tira')) {
      list.push('Insumo clínico', 'Diagnóstico rápido', 'Consumible');
    } else {
      list.push(activeProduct.categoria.split(' ')[0] || 'Insumo', 'SIIL', 'Institucional');
    }
    return list;
  }, [activeProduct]);

  return (
    <div className="space-y-4">
      {/* ===================== FILTROS & ACCIONES PRINCIPALES ===================== */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          {/* Combos con filtros */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
            {/* Combo 1: Categoría */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Categoría
              </label>
              <select
                value={filtroCategoria}
                onChange={handleCategoryChange}
                className="w-full text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2340] focus:border-transparent transition-all shadow-2xs cursor-pointer"
              >
                <option value="TODAS">Todas las categorías</option>
                {categorias.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Combo 2: Subcategoría */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Subcategoría
              </label>
              <select
                value={filtroSubcategoria}
                onChange={(e) => {
                  setFiltroSubcategoria(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2340] focus:border-transparent transition-all shadow-2xs cursor-pointer"
              >
                <option value="TODAS">Todas las subcategorías</option>
                {subcategorias.map((sc) => (
                  <option key={sc} value={sc}>
                    {sc}
                  </option>
                ))}
              </select>
            </div>

            {/* Combo 3: Estado */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Estado
              </label>
              <select
                value={filtroEstado}
                onChange={(e) => {
                  setFiltroEstado(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2340] focus:border-transparent transition-all shadow-2xs cursor-pointer"
              >
                <option value="TODOS">Todos los estados</option>
                <option value="Activo">Activo</option>
                <option value="En revisión">En revisión</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          {/* Botones de acción a la derecha */}
          <div className="flex flex-wrap items-center gap-2.5 self-end">
            <button
              type="button"
              onClick={handleLimpiarFiltros}
              className="text-xs font-semibold text-[#0B2340] dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 hover:underline transition-colors py-2 px-1 cursor-pointer"
            >
              Limpiar filtros
            </button>

            {onOpenImportar && (
              <button
                type="button"
                onClick={onOpenImportar}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-[0.98] cursor-pointer"
                title="Importar catálogo masivo desde archivo Excel"
              >
                <FileSpreadsheet className="w-4 h-4 text-white" />
                <span>Importar</span>
              </button>
            )}

            {onExportar && (
              <button
                type="button"
                onClick={onExportar}
                className="px-3.5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-[0.98] cursor-pointer"
                title="Descargar catálogo en formato Excel (.xlsx)"
              >
                <Download className="w-4 h-4 text-white" />
                <span>Exportar</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAddProduct}
              className="px-4 py-2.5 rounded-xl bg-[#0f172a] dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>+ Agregar producto</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================== BANNER INFORMATIVO INSTITUCIONAL ===================== */}
      <div className="p-3.5 bg-sky-50/80 dark:bg-sky-950/60 border border-sky-200/90 dark:border-sky-800 rounded-2xl flex items-center gap-3 text-xs text-sky-950 dark:text-sky-200 shadow-2xs">
        <div className="w-5 h-5 rounded-full bg-sky-100 dark:bg-sky-900 text-[#0B2340] dark:text-sky-300 flex items-center justify-center shrink-0">
          <Info className="w-3.5 h-3.5 stroke-[2.5]" />
        </div>
        <p className="leading-relaxed">
          <strong className="font-bold text-sky-900 dark:text-sky-100">Importante:</strong> Las altas o cambios en el catálogo maestro requieren una justificación y la notificación al administrador del sistema para su revisión y autorización.
        </p>
      </div>

      {/* ===================== GRID PRINCIPAL: TABLA + PANEL DETALLE ===================== */}
      <div className="grid grid-cols-12 gap-5 items-start">
        {/* COLUMNA TABLA */}
        <div className={`${isDetailOpen && activeProduct ? 'col-span-12 xl:col-span-8' : 'col-span-12'} space-y-3 transition-all duration-200`}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
            {/* Barra superior de resultados & Selector de paginación */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900">
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Resultados: <strong className="text-slate-900 dark:text-white font-bold">{totalResultados.toLocaleString('es-MX')} productos</strong>
              </div>

              {/* Selector de Paginación */}
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span>Mostrar</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    const val = e.target.value === 'todo' ? 'todo' : Number(e.target.value);
                    setPageSize(val);
                    setCurrentPage(1);
                  }}
                  className="text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2340] cursor-pointer shadow-2xs"
                >
                  <option value={10}>10 por página</option>
                  <option value={20}>20 por página</option>
                  <option value={30}>30 por página</option>
                  <option value={50}>50 por página</option>
                  <option value={100}>100 por página</option>
                  <option value="todo">Todos</option>
                </select>
              </div>
            </div>

            {/* Tabla */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 select-none">
                    <th className="py-3 px-3 w-10 text-center font-bold"></th>
                    
                    <th
                      onClick={() => handleSort('categoria')}
                      className="py-3 px-3 font-bold hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        <span>Categoría</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>

                    <th
                      onClick={() => handleSort('subcategoria')}
                      className="py-3 px-3 font-bold hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        <span>Subcategoría</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>

                    <th
                      onClick={() => handleSort('nombreEstandarizado')}
                      className="py-3 px-3 font-bold hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        <span>Producto</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>

                    <th
                      onClick={() => handleSort('id')}
                      className="py-3 px-3 font-bold hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        <span>ID Producto / CVP</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>

                    <th
                      onClick={() => handleSort('tipoProducto')}
                      className="py-3 px-3 font-bold hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        <span>Tipo</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>

                    <th
                      onClick={() => handleSort('estado')}
                      className="py-3 px-3 font-bold hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        <span>Estado</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>

                    <th
                      onClick={() => handleSort('fechaActualizacion')}
                      className="py-3 px-3 font-bold hover:text-slate-900 dark:hover:text-white cursor-pointer hidden md:table-cell"
                    >
                      <div className="flex items-center gap-1">
                        <span>Última actualización</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>

                    <th className="py-3 px-3 font-bold text-center">Acciones</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {paginatedProductos.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-slate-400 dark:text-slate-500">
                        <Package className="w-10 h-10 mx-auto mb-3 text-slate-400 dark:text-slate-500 opacity-60" />
                        <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                          No existen productos que coincidan con la búsqueda.
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                          Prueba seleccionando otras opciones en los filtros superiores o solicita la creación de un nuevo bien.
                        </p>
                        <div className="flex items-center justify-center gap-2 mt-3">
                          <button
                            type="button"
                            onClick={handleLimpiarFiltros}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                          >
                            Limpiar filtros
                          </button>
                          <button
                            type="button"
                            onClick={onOpenAddProduct}
                            className="px-3.5 py-1.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold shadow-xs cursor-pointer"
                          >
                            + Agregar producto
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedProductos.map((prod) => {
                      const isSelected = activeProduct?.id === prod.id && isDetailOpen;
                      const tipoInfo = getTipoBadge(prod.tipoProducto);
                      const isEnRevision = prod.estado === 'Pendiente de Definición' || (prod.estado as any) === 'En revisión';
                      const isActivo = prod.estado === 'Activo';

                      return (
                        <tr
                          key={prod.id}
                          onClick={() => handleSelectProduct(prod)}
                          className={`group cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-sky-50/70 dark:bg-slate-800/80 font-medium'
                              : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          {/* Radio selector */}
                          <td className="py-3 px-3 text-center">
                            <div className="flex items-center justify-center">
                              <span
                                className={`w-4 h-4 rounded-full border transition-all flex items-center justify-center ${
                                  isSelected
                                    ? 'border-[#0B2340] bg-white dark:bg-slate-900 ring-2 ring-sky-200 dark:ring-sky-900'
                                    : 'border-slate-300 dark:border-slate-700 group-hover:border-slate-400 bg-white dark:bg-slate-900'
                                }`}
                              >
                                {isSelected && (
                                  <span className="w-2 h-2 rounded-full bg-[#0B2340]" />
                                )}
                              </span>
                            </div>
                          </td>

                          {/* Categoría con icono */}
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0 group-hover:bg-sky-100 dark:group-hover:bg-sky-950 group-hover:text-[#0B2340] dark:group-hover:text-sky-300 transition-colors">
                                <CategoryIcon categoria={prod.categoria} className="w-3.5 h-3.5" />
                              </div>
                              <span className="truncate max-w-[120px] text-slate-800 dark:text-slate-200 font-medium">
                                {prod.categoria}
                              </span>
                            </div>
                          </td>

                          {/* Subcategoría */}
                          <td className="py-3 px-3 text-slate-600 dark:text-slate-400 truncate max-w-[110px]">
                            {prod.subcategoria}
                          </td>

                          {/* Producto */}
                          <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white truncate max-w-[180px]">
                            {prod.nombreEstandarizado}
                          </td>

                          {/* ID_Producto e ID_CVP */}
                          <td className="py-3 px-3">
                            <div className="font-mono text-[11px] font-bold text-slate-900 dark:text-white leading-tight">
                              {prod.idProducto || prod.id}
                            </div>
                            <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                              <span className="text-[9px] font-bold uppercase px-1 py-0.2 bg-sky-50 dark:bg-sky-950 text-[#0B2340] dark:text-sky-300 border border-sky-200/60 dark:border-sky-800 rounded">
                                CVP
                              </span>
                              <span>{prod.idCvp || prod.codigoOriginal || '—'}</span>
                            </div>
                          </td>

                          {/* Tipo */}
                          <td className="py-3 px-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${tipoInfo.colorClass}`}
                            >
                              {tipoInfo.label}
                            </span>
                          </td>

                          {/* Estado */}
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5 font-medium">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isActivo
                                    ? 'bg-emerald-500'
                                    : isEnRevision
                                    ? 'bg-amber-500'
                                    : 'bg-slate-400'
                                }`}
                              />
                              <span
                                className={`text-[11px] ${
                                  isActivo
                                    ? 'text-emerald-800 dark:text-emerald-300'
                                    : isEnRevision
                                    ? 'text-amber-800 dark:text-amber-300 font-semibold'
                                    : 'text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                {isEnRevision ? 'En revisión' : prod.estado}
                              </span>
                            </div>
                          </td>

                          {/* Última actualización */}
                          <td className="py-3 px-3 text-slate-500 dark:text-slate-400 text-[11px] whitespace-nowrap hidden md:table-cell font-normal">
                            {formatFecha(prod.fechaActualizacion || prod.fechaCreacion)}
                          </td>

                          {/* Acciones */}
                          <td className="py-3 px-3 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1 relative">
                              <button
                                type="button"
                                onClick={() => {
                                  if (onViewProducto) {
                                    onViewProducto(prod);
                                  } else {
                                    handleSelectProduct(prod);
                                  }
                                }}
                                title="Ver ficha detallada del producto"
                                className="p-1.5 text-slate-400 hover:text-[#0B2340] dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setOpenActionMenuId(openActionMenuId === prod.id ? null : prod.id)
                                }
                                title="Más opciones"
                                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>

                              {/* Dropdown contextual */}
                              {openActionMenuId === prod.id && (
                                <div
                                  className="absolute right-0 top-8 z-30 w-44 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 text-xs text-left animate-in fade-in zoom-in-95 duration-100"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {isAdmin && onEditProducto && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenActionMenuId(null);
                                        onEditProducto(prod);
                                      }}
                                      className="w-full px-3 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 font-medium cursor-pointer"
                                    >
                                      <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Editar producto</span>
                                    </button>
                                  )}

                                  {onDuplicateProducto && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenActionMenuId(null);
                                        onDuplicateProducto(prod);
                                      }}
                                      className="w-full px-3 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 font-medium cursor-pointer"
                                    >
                                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Duplicar registro</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenActionMenuId(null);
                                      onRequestBaja(prod);
                                    }}
                                    className="w-full px-3 py-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 flex items-center gap-2 font-medium border-t border-slate-100 dark:border-slate-800 mt-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Solicitar baja</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginación Inferior */}
            <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {pageSize === 'todo' ? (
                  <span>
                    Mostrando todos los <strong className="text-slate-800 dark:text-slate-200">{totalResultados}</strong> productos
                  </span>
                ) : (
                  <span>
                    Mostrando{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {totalResultados === 0 ? 0 : (currentPage - 1) * (effectivePageSize as number) + 1}
                    </strong>{' '}
                    –{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {Math.min(currentPage * (effectivePageSize as number), totalResultados)}
                    </strong>{' '}
                    de <strong className="text-slate-800 dark:text-slate-200">{totalResultados.toLocaleString('es-MX')}</strong> productos
                  </span>
                )}
              </div>

              {/* Botones de paginación numerada */}
              {pageSize !== 'todo' && totalPages > 1 && (
                <div className="flex items-center gap-1">
                  {/* Anterior */}
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
                    aria-label="Página anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {/* Páginas numeradas estilo mockup: 1, 2, 3, 4, 5 ... N */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setCurrentPage(pg)}
                      className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        currentPage === pg
                          ? 'bg-[#1e3a8a] dark:bg-sky-600 text-white shadow-2xs'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {pg}
                    </button>
                  ))}

                  {totalPages > 5 && (
                    <>
                      <span className="px-1 text-slate-400 dark:text-slate-500 text-xs">...</span>
                      <button
                        type="button"
                        onClick={() => setCurrentPage(totalPages)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          currentPage === totalPages
                            ? 'bg-[#1e3a8a] dark:bg-sky-600 text-white shadow-2xs'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {totalPages}
                      </button>
                    </>
                  )}

                  {/* Siguiente */}
                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
                    aria-label="Página siguiente"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ===================== COLUMNA DETALLE DEL PRODUCTO (PANEL DERECHO) ===================== */}
        {isDetailOpen && activeProduct && (
          <div className="col-span-12 xl:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-5 sticky top-20 animate-in fade-in duration-150">
            {/* Header del detalle */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Detalle del producto
              </h3>
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                title="Cerrar panel de detalle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Vista Previa Visual del Producto */}
            <div>
              <div className="relative group">
                <ProductVisual producto={activeProduct} size="md" />
                {isAdmin && onEditProducto && (
                  <button
                    type="button"
                    onClick={() => onEditProducto(activeProduct)}
                    className="absolute bottom-2.5 right-2.5 px-2.5 py-1.5 rounded-lg bg-white/95 dark:bg-slate-800/95 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-[#0B2340] dark:hover:text-sky-300 border border-slate-200/90 dark:border-slate-700 shadow-md text-[11px] font-semibold flex items-center gap-1.5 backdrop-blur-xs opacity-90 group-hover:opacity-100 transition-all cursor-pointer"
                    title="Modificar o agregar imagen al producto"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#0B2340] dark:text-sky-400" />
                    <span>{activeProduct.evidenciaImagen ? 'Cambiar imagen' : 'Agregar imagen'}</span>
                  </button>
                )}
              </div>

              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {activeProduct.nombreEstandarizado}
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    {activeProduct.estado === 'Pendiente de Definición' ? 'En revisión' : activeProduct.estado}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                    ID_Producto: <strong className="text-slate-900 dark:text-white font-bold">{activeProduct.idProducto || activeProduct.id}</strong>
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                    ID_CVP: <strong className="text-[#0B2340] dark:text-sky-400 font-bold">{activeProduct.idCvp || activeProduct.codigoOriginal}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Metadatos en formato lista */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs">
              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Categoría:</span>
                <span className="col-span-2 text-slate-900 dark:text-white font-semibold">{activeProduct.categoria}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Subcategoría:</span>
                <span className="col-span-2 text-slate-800 dark:text-slate-200">{activeProduct.subcategoria}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Tipo:</span>
                <div className="col-span-2">
                  {(() => {
                    const badge = getTipoBadge(activeProduct.tipoProducto);
                    return (
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.colorClass}`}>
                        {badge.label}
                      </span>
                    );
                  })()}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">ID_Producto:</span>
                <span className="col-span-2 font-mono font-bold text-slate-900 dark:text-white">{activeProduct.idProducto || activeProduct.id}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">ID_CVP:</span>
                <span className="col-span-2 font-mono font-bold text-[#0B2340] dark:text-sky-400">{activeProduct.idCvp || activeProduct.codigoOriginal}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Marca:</span>
                <span className="col-span-2 text-slate-800 dark:text-slate-200 font-medium">{activeProduct.marca || 'N/D'}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Modelo / Versión:</span>
                <span className="col-span-2 text-slate-800 dark:text-slate-200 font-medium">{activeProduct.modelo || 'N/D'}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Unidad Base:</span>
                <span className="col-span-2 text-slate-800 dark:text-slate-200">{activeProduct.unidadMedida}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Presentación:</span>
                <span className="col-span-2 text-slate-800 dark:text-slate-200">{activeProduct.presentacion || 'Individual'}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Registro Sanitario:</span>
                <span className="col-span-2 font-mono text-slate-800 dark:text-slate-200">{activeProduct.registroSanitario || 'N/A'}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Número de Serie:</span>
                <span className="col-span-2 text-[11px] text-amber-700 dark:text-amber-300 font-medium bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200/80 dark:border-amber-800/60">
                  No aplica en catálogo (se asigna en inventario físico)
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-0.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Descripción:</span>
                <span className="col-span-2 text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                  {activeProduct.descripcion || 'Sin descripción adicional registrada en catálogo.'}
                </span>
              </div>
            </div>

            {/* Sección: Etiquetas */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                <Tag className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>Etiquetas</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {etiquetasProducto.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border border-sky-200/60 dark:border-sky-800/60"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Sección: Notas */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                <FileText className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>Notas</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeProduct.observaciones ||
                  'Equipo estándar para personal administrativo y operativo. Puede sustituirse por un modelo equivalente autorizado por la Coordinación de Inventario.'}
              </div>
            </div>

            {/* Botones de acción inferiores */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onEditProducto && onEditProducto(activeProduct)}
                disabled={!isAdmin}
                className="py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 disabled:hover:bg-transparent shadow-2xs cursor-pointer"
                title={isAdmin ? 'Modificar ficha de producto' : 'Requiere rol Administrador SIIL'}
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                <span>Editar</span>
              </button>

              <button
                type="button"
                onClick={() => onDuplicateProducto && onDuplicateProducto(activeProduct)}
                className="py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                title="Duplicar datos para nueva propuesta"
              >
                <Copy className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                <span>Duplicar</span>
              </button>

              <button
                type="button"
                onClick={() => onRequestBaja(activeProduct)}
                className="py-2 px-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                title="Iniciar trámite de baja lógica"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>Dar de baja</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
