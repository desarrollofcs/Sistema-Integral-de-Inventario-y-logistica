/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, RotateCcw } from 'lucide-react';

export interface FiltrosEntregasState {
  busqueda: string;
  estado: string;
  institucion: string;
  entidad: string;
  destino: string;
  fechaDespacho: string;
}

interface EntregasFiltrosProps {
  filtros: FiltrosEntregasState;
  onChangeFiltros: (nuevos: Partial<FiltrosEntregasState>) => void;
  onLimpiarFiltros: () => void;
  totalFiltrados: number;
  totalGlobal: number;
}

export const EntregasFiltros: React.FC<EntregasFiltrosProps> = ({
  filtros,
  onChangeFiltros,
  onLimpiarFiltros,
  totalFiltrados,
  totalGlobal,
}) => {
  const tieneFiltrosActivos =
    Boolean(filtros.busqueda) ||
    Boolean(filtros.estado) ||
    Boolean(filtros.institucion) ||
    Boolean(filtros.entidad) ||
    Boolean(filtros.destino) ||
    Boolean(filtros.fechaDespacho);

  return (
    <div className="p-5 rounded-3xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 space-y-4">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por folio, ID envío, transportista, guía o destinatario..."
            value={filtros.busqueda}
            onChange={(e) => onChangeFiltros({ busqueda: e.target.value })}
            className="w-full pl-10 pr-4 h-11 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0B2340] transition-all"
          />
        </div>

        {/* Counters & Clear Button */}
        <div className="flex items-center gap-3 justify-between sm:justify-end">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono">
            {totalFiltrados} de {totalGlobal} envíos despachados
          </span>

          {tieneFiltrosActivos && (
            <button
              onClick={onLimpiarFiltros}
              className="inline-flex items-center gap-1 px-4 h-11 rounded-full border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 text-xs font-bold transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar Filtros</span>
            </button>
          )}
        </div>
      </div>

      {/* Select Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Etapa / Estado
          </label>
          <select
            value={filtros.estado}
            onChange={(e) => onChangeFiltros({ estado: e.target.value })}
            className="w-full px-4 h-11 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#143A5E] text-sm font-medium text-slate-800 dark:text-slate-200 cursor-pointer focus:ring-2 focus:ring-[#0B2340]"
          >
            <option value="">Todas las Etapas</option>
            <option value="En movimiento">En tránsito / En movimiento</option>
            <option value="Incidencia">Con Incidencia</option>
            <option value="Entregado">Confirmado / Entregado</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Institución
          </label>
          <input
            type="text"
            placeholder="Ej. IMSS, SS, FCS..."
            value={filtros.institucion}
            onChange={(e) => onChangeFiltros({ institucion: e.target.value })}
            className="w-full px-4 h-11 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#143A5E] text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Entidad Federativa
          </label>
          <input
            type="text"
            placeholder="Ej. Chiapas, Oaxaca..."
            value={filtros.entidad}
            onChange={(e) => onChangeFiltros({ entidad: e.target.value })}
            className="w-full px-4 h-11 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#143A5E] text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Destino / Unidad
          </label>
          <input
            type="text"
            placeholder="Nombre de la unidad..."
            value={filtros.destino}
            onChange={(e) => onChangeFiltros({ destino: e.target.value })}
            className="w-full px-4 h-11 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#143A5E] text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Fecha Despacho
          </label>
          <input
            type="date"
            value={filtros.fechaDespacho}
            onChange={(e) => onChangeFiltros({ fechaDespacho: e.target.value })}
            className="w-full px-4 h-11 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#143A5E] text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0B2340]"
          />
        </div>
      </div>
    </div>
  );
};
