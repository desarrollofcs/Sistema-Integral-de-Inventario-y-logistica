/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, RotateCcw } from 'lucide-react';
import {
  INSTITUCIONES_SIIL,
  ENTIDADES_FEDERATIVAS,
} from '../../../data/solicitudesInitialData';

export interface FiltrosValidacionState {
  busqueda: string;
  estado: string;
  prioridad: string;
  tipo: string;
  institucion: string;
  entidad: string;
  fechaInicio: string;
  fechaFin: string;
}

interface ValidacionFiltrosProps {
  filtros: FiltrosValidacionState;
  onChangeFiltros: (nuevosFiltros: Partial<FiltrosValidacionState>) => void;
  onLimpiarFiltros: () => void;
  totalFiltradas: number;
  totalGlobal: number;
}

export const ValidacionFiltros: React.FC<ValidacionFiltrosProps> = ({
  filtros,
  onChangeFiltros,
  onLimpiarFiltros,
  totalFiltradas,
  totalGlobal,
}) => {
  const tieneFiltrosActivos =
    Boolean(filtros.busqueda.trim()) ||
    Boolean(filtros.estado) ||
    Boolean(filtros.prioridad) ||
    Boolean(filtros.tipo) ||
    Boolean(filtros.institucion) ||
    Boolean(filtros.entidad) ||
    Boolean(filtros.fechaInicio) ||
    Boolean(filtros.fechaFin);

  return (
    <div className="p-5 rounded-3xl bg-white dark:bg-[#10304F] border border-slate-200 dark:border-slate-700 space-y-4">
      {/* Upper bar: Search input & quick stats */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por folio (ej. IMSS-OAX-20261105-0001), institución, entidad o solicitante..."
            value={filtros.busqueda}
            onChange={(e) => onChangeFiltros({ busqueda: e.target.value })}
            className="w-full h-11 pl-10 pr-4 rounded-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-[#143A5E] text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2340] font-medium"
          />
          {filtros.busqueda && (
            <button
              onClick={() => onChangeFiltros({ busqueda: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              ×
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <span className="text-sm text-slate-500 dark:text-slate-400 font-semibold">
            Mostrando <strong className="font-mono text-slate-900 dark:text-white">{totalFiltradas}</strong> de {totalGlobal} solicitudes recibidas
          </span>

          {tieneFiltrosActivos && (
            <button
              onClick={onLimpiarFiltros}
              className="inline-flex min-h-11 items-center gap-1.5 px-4 rounded-full border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-bold text-slate-600 dark:text-slate-300 transition-all cursor-pointer shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>Limpiar filtros</span>
            </button>
          )}
        </div>
      </div>

      {/* Selectors grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs">
        {/* Estado */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1.5">
            Estado de Dictamen
          </label>
          <select
            value={filtros.estado}
            onChange={(e) => onChangeFiltros({ estado: e.target.value })}
            className="w-full h-11 px-4 rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
          >
            <option value="">Todos los Estados</option>
            <option value="Pendiente de validación">Pendiente de validación</option>
            <option value="En revisión">En revisión</option>
            <option value="Autorizada">Autorizada</option>
            <option value="Autorizada parcialmente">Autorizada parcialmente</option>
            <option value="Requiere ajuste">Requiere ajuste</option>
            <option value="Rechazada">Rechazada</option>
          </select>
        </div>

        {/* Prioridad */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1.5">
            Prioridad
          </label>
          <select
            value={filtros.prioridad}
            onChange={(e) => onChangeFiltros({ prioridad: e.target.value })}
            className="w-full h-11 px-4 rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
          >
            <option value="">Todas las Prioridades</option>
            <option value="Normal">Normal</option>
            <option value="Alta">Alta</option>
            <option value="Urgente">Urgente</option>
          </select>
        </div>

        {/* Tipo */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1.5">
            Tipo de Solicitud
          </label>
          <select
            value={filtros.tipo}
            onChange={(e) => onChangeFiltros({ tipo: e.target.value })}
            className="w-full h-11 px-4 rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
          >
            <option value="">Todos los Tipos</option>
            <option value="Primera entrega">Primera entrega</option>
            <option value="Resurtimiento">Resurtimiento</option>
            <option value="Reposición">Reposición</option>
            <option value="Otro">Otro</option>
          </select>
        </div>

        {/* Institución */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1.5">
            Institución
          </label>
          <select
            value={filtros.institucion}
            onChange={(e) => onChangeFiltros({ institucion: e.target.value })}
            className="w-full h-11 px-4 rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
          >
            <option value="">Todas las Instituciones</option>
            {INSTITUCIONES_SIIL.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>
        </div>

        {/* Entidad */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1.5">
            Entidad Federativa
          </label>
          <select
            value={filtros.entidad}
            onChange={(e) => onChangeFiltros({ entidad: e.target.value })}
            className="w-full h-11 px-4 rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
          >
            <option value="">Todas las Entidades</option>
            {ENTIDADES_FEDERATIVAS.map((ent) => (
              <option key={ent} value={ent}>
                {ent}
              </option>
            ))}
          </select>
        </div>

        {/* Rango de fechas */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1.5">
            Fecha Desde
          </label>
          <input
            type="date"
            value={filtros.fechaInicio}
            onChange={(e) => onChangeFiltros({ fechaInicio: e.target.value })}
            className="w-full h-11 px-4 rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#143A5E] text-[#0E2A47] dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#0B2340]"
          />
        </div>
      </div>
    </div>
  );
};
