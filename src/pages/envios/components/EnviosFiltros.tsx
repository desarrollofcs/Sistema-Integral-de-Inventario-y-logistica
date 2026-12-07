/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';
import { FiltrosEnviosState } from '../../../types/envios';

interface EnviosFiltrosProps {
  filtros: FiltrosEnviosState;
  onChangeFiltros: (nuevos: Partial<FiltrosEnviosState>) => void;
  onLimpiarFiltros: () => void;
  totalFiltrados: number;
  totalGlobal: number;
}

export const EnviosFiltros: React.FC<EnviosFiltrosProps> = ({
  filtros,
  onChangeFiltros,
  onLimpiarFiltros,
  totalFiltrados,
  totalGlobal,
}) => {
  return (
    <div className="bg-white dark:bg-[#10304F] rounded-3xl p-5 border border-slate-200 dark:border-slate-700 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 text-[#0B2340]" />
          <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
            Filtros y Búsqueda Logística
          </h2>
          <span className="px-2.5 py-0.5 rounded-full font-mono text-xs bg-[#E8F2FA] text-[#0B2340] dark:bg-white/10 dark:text-[#8FBFE3]">
            {totalFiltrados} de {totalGlobal} solicitudes / envíos
          </span>
        </div>

        <button
          onClick={onLimpiarFiltros}
          className="inline-flex min-h-10 items-center gap-1.5 px-4 rounded-full border border-slate-200 dark:border-slate-600 text-sm font-bold text-[#0E2A47] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restablecer filtros
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search by Folio, Institution, Entity, Recipient */}
        <div className="relative">
          <label className="block text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase mb-1.5">
            Búsqueda General
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <input
              type="text"
              value={filtros.busqueda}
              onChange={(e) => onChangeFiltros({ busqueda: e.target.value })}
              placeholder="Folio, institución, guía o destinatario..."
              className="w-full pl-9 pr-3 h-11 text-sm rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
            />
          </div>
        </div>

        {/* State Filter */}
        <div>
          <label className="block text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase mb-1.5">
            Estado de Orden / Proceso
          </label>
          <select
            value={filtros.estadoOrden}
            onChange={(e) => onChangeFiltros({ estadoOrden: e.target.value })}
            className="w-full px-3 h-11 text-sm rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
          >
            <option value="">Todos los estados</option>
            <option value="Pendiente">Pendiente de iniciar orden</option>
            <option value="En preparación">En preparación (Surtido)</option>
            <option value="Empaquetada">Empaquetada</option>
            <option value="Revisada">Revisada por Logística (Listo para Despacho)</option>
            <option value="Despachada">Despachada (En movimiento)</option>
          </select>
        </div>

        {/* Entity Filter */}
        <div>
          <label className="block text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase mb-1.5">
            Entidad Federativa
          </label>
          <input
            type="text"
            value={filtros.entidad}
            onChange={(e) => onChangeFiltros({ entidad: e.target.value })}
            placeholder="Ej. Chiapas, Oaxaca, CDMX..."
            className="w-full px-3 h-11 text-sm rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
          />
        </div>

        {/* Date Range Filter */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase mb-1.5">
              Fecha Desde
            </label>
            <input
              type="date"
              value={filtros.fechaInicio}
              onChange={(e) => onChangeFiltros({ fechaInicio: e.target.value })}
              className="w-full px-2.5 h-11 text-sm rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase mb-1.5">
              Fecha Hasta
            </label>
            <input
              type="date"
              value={filtros.fechaFin}
              onChange={(e) => onChangeFiltros({ fechaFin: e.target.value })}
              className="w-full px-2.5 h-11 text-sm rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
