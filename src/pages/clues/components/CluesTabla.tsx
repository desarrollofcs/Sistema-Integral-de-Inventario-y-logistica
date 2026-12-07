/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Building2,
  Eye,
  Edit3,
  Power,
  ChevronUp,
  ChevronDown,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Building,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { CluesRecord, isEstatusOperativo } from '../../../types/clues';

interface CluesTablaProps {
  cluesRecords: CluesRecord[];
  onVerDetalle: (record: CluesRecord) => void;
  onEditarRecord: (record: CluesRecord) => void;
  onToggleActivo: (record: CluesRecord) => void;
  onAbrirImportar?: () => void;
  onAbrirNuevo?: () => void;
}

type SortField =
  | 'clues'
  | 'nombreUnidad'
  | 'nombreInstitucion'
  | 'entidad'
  | 'municipio'
  | 'localidad'
  | 'nombreTipoEstablecimiento'
  | 'nivelAtencion'
  | 'estatusOperacion';

export const CluesTabla: React.FC<CluesTablaProps> = ({
  cluesRecords,
  onVerDetalle,
  onEditarRecord,
  onToggleActivo,
  onAbrirImportar,
  onAbrirNuevo,
}) => {
  // Sorting state
  const [sortField, setSortField] = useState<SortField>('nombreUnidad');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Sorting handler
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const sortedRecords = useMemo(() => {
    return [...cluesRecords].sort((a, b) => {
      let valA: string = (a[sortField] || '').toString().toLowerCase();
      let valB: string = (b[sortField] || '').toString().toLowerCase();

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [cluesRecords, sortField, sortDirection]);

  // Paginated records
  const totalRecords = sortedRecords.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const validCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedRecords = useMemo(() => {
    const start = (validCurrentPage - 1) * pageSize;
    return sortedRecords.slice(start, start + pageSize);
  }, [sortedRecords, validCurrentPage, pageSize]);

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ChevronDown className="w-3 h-3 text-slate-300 dark:text-slate-600 opacity-50" />;
    }
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-[#0B2340] font-bold" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-[#0B2340] font-bold" />
    );
  };

  if (totalRecords === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-[#0B2340] flex items-center justify-center mx-auto shadow-2xs">
          <Building2 className="w-8 h-8" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h3 className="text-base font-extrabold text-[#0E2A47] dark:text-white">
            El Catálogo CLUES no contiene registros
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Actualmente no hay ninguna unidad de salud registrada. Puedes subir tus registros mediante la <strong>Importación Masiva desde Excel / CSV</strong> o agregarlos individualmente.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          {onAbrirImportar && (
            <button
              onClick={onAbrirImportar}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
            >
              <span>Importar Excel / CSV</span>
            </button>
          )}
          {onAbrirNuevo && (
            <button
              onClick={onAbrirNuevo}
              className="px-4 py-2.5 rounded-xl bg-[#0B2340] hover:bg-[#14365C] text-white text-xs font-bold transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
            >
              <span>+ Nuevo CLUES</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden flex flex-col">
      {/* Table header bar */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#0B2340]" />
          <h2 className="text-sm font-extrabold text-[#0E2A47] dark:text-white tracking-tight">
            Directorio Nacional de Establecimientos de Salud (CLUES)
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            Mostrando {Math.min((validCurrentPage - 1) * pageSize + 1, totalRecords)} -{' '}
            {Math.min(validCurrentPage * pageSize, totalRecords)} de {totalRecords} unidades
          </span>
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10.5px]">
              {/* 1. CLUES */}
              <th
                onClick={() => handleSort('clues')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  <span>CLUES</span>
                  {renderSortIcon('clues')}
                </div>
              </th>

              {/* 2. NOMBRE DE LA UNIDAD */}
              <th
                onClick={() => handleSort('nombreUnidad')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none min-w-[200px]"
              >
                <div className="flex items-center gap-1">
                  <span>Nombre de la Unidad</span>
                  {renderSortIcon('nombreUnidad')}
                </div>
              </th>

              {/* 3. NOMBRE DE LA INSTITUCION */}
              <th
                onClick={() => handleSort('nombreInstitucion')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Institución</span>
                  {renderSortIcon('nombreInstitucion')}
                </div>
              </th>

              {/* 4. ENTIDAD */}
              <th
                onClick={() => handleSort('entidad')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Entidad</span>
                  {renderSortIcon('entidad')}
                </div>
              </th>

              {/* 5. MUNICIPIO */}
              <th
                onClick={() => handleSort('municipio')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Municipio</span>
                  {renderSortIcon('municipio')}
                </div>
              </th>

              {/* 6. LOCALIDAD */}
              <th
                onClick={() => handleSort('localidad')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Localidad</span>
                  {renderSortIcon('localidad')}
                </div>
              </th>

              {/* 7. NOMBRE TIPO ESTABLECIMIENTO */}
              <th
                onClick={() => handleSort('nombreTipoEstablecimiento')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Tipo Establecimiento</span>
                  {renderSortIcon('nombreTipoEstablecimiento')}
                </div>
              </th>

              {/* 8. NIVEL ATENCION */}
              <th
                onClick={() => handleSort('nivelAtencion')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Nivel Atención</span>
                  {renderSortIcon('nivelAtencion')}
                </div>
              </th>

              {/* 9. ESTATUS DE OPERACION */}
              <th
                onClick={() => handleSort('estatusOperacion')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Estatus Operación</span>
                  {renderSortIcon('estatusOperacion')}
                </div>
              </th>

              {/* ACCIONES */}
              <th className="py-3 px-3 text-right">Acciones</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {paginatedRecords.map((item) => {
              const esOperativo = isEstatusOperativo(item.estatusOperacion);

              return (
                <tr
                  key={item.clues}
                  className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                    !item.activo ? 'opacity-65 bg-slate-50/40 dark:bg-slate-900/40' : ''
                  }`}
                >
                  {/* 1. CLUES */}
                  <td className="py-3 px-3 font-mono font-bold text-[#0B2340] dark:text-sky-400 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span>{item.clues}</span>
                      {!item.activo && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          Inactivo
                        </span>
                      )}
                    </div>
                  </td>

                  {/* 2. NOMBRE DE LA UNIDAD */}
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-800 dark:text-slate-100 line-clamp-1">
                      {item.nombreUnidad}
                    </div>
                    {item.nombreComercial && item.nombreComercial !== item.nombreUnidad && (
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 italic truncate">
                        {item.nombreComercial}
                      </div>
                    )}
                  </td>

                  {/* 3. NOMBRE DE LA INSTITUCION */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{item.nombreInstitucion}</span>
                    </div>
                  </td>

                  {/* 4. ENTIDAD */}
                  <td className="py-3 px-3 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {item.entidad}
                  </td>

                  {/* 5. MUNICIPIO */}
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {item.municipio}
                  </td>

                  {/* 6. LOCALIDAD */}
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {item.localidad || item.municipio}
                  </td>

                  {/* 7. NOMBRE TIPO ESTABLECIMIENTO */}
                  <td className="py-3 px-3">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 truncate max-w-[140px]">
                      {item.nombreTipoEstablecimiento}
                    </span>
                  </td>

                  {/* 8. NIVEL ATENCION */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                        item.nivelAtencion?.toUpperCase().includes('PRIMER')
                          ? 'bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                          : item.nivelAtencion?.toUpperCase().includes('SEGUNDO')
                          ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                          : item.nivelAtencion?.toUpperCase().includes('TERCER')
                          ? 'bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {item.nivelAtencion || 'NO APLICA'}
                    </span>
                  </td>

                  {/* 9. ESTATUS DE OPERACION */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                        esOperativo
                          ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                      }`}
                    >
                      {esOperativo ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                      )}
                      <span>{item.estatusOperacion || 'FUERA DE OPERACIÓN'}</span>
                    </span>
                  </td>

                  {/* ACCIONES */}
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      {/* Ver Detalle */}
                      <button
                        onClick={() => onVerDetalle(item)}
                        title="Ver detalle completo de la CLUES"
                        className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Editar */}
                      <button
                        onClick={() => onEditarRecord(item)}
                        title="Editar registro CLUES"
                        className="p-1.5 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/60 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Toggle Activo / Desactivar */}
                      <button
                        onClick={() => onToggleActivo(item)}
                        title={item.activo ? 'Desactivar registro CLUES' : 'Activar registro CLUES'}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          item.activo
                            ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
                            : 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/60'
                        }`}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Filas por página:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-slate-400 font-medium mr-2">
            Página <strong className="text-slate-800 dark:text-slate-200">{validCurrentPage}</strong> de{' '}
            <strong className="text-slate-800 dark:text-slate-200">{totalPages}</strong>
          </span>

          <button
            onClick={() => setCurrentPage(1)}
            disabled={validCurrentPage === 1}
            title="Primera página"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={validCurrentPage === 1}
            title="Página anterior"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={validCurrentPage === totalPages}
            title="Página siguiente"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setCurrentPage(totalPages)}
            disabled={validCurrentPage === totalPages}
            title="Última página"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
