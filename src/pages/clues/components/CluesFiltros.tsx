/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';
import { FiltrosCluesState } from '../../../types/clues';

interface CluesFiltrosProps {
  filtros: FiltrosCluesState;
  onChangeFiltros: (nuevos: Partial<FiltrosCluesState>) => void;
  onLimpiarFiltros: () => void;
  totalFiltrados: number;
  totalGlobal: number;
  opcionesEntidades: string[];
  opcionesInstituciones: string[];
  opcionesTiposEstablecimiento: string[];
  opcionesEstatusOperacion: string[];
  opcionesNivelesAtencion: string[];
}

export const CluesFiltros: React.FC<CluesFiltrosProps> = ({
  filtros,
  onChangeFiltros,
  onLimpiarFiltros,
  totalFiltrados,
  totalGlobal,
  opcionesEntidades,
  opcionesInstituciones,
  opcionesTiposEstablecimiento,
  opcionesEstatusOperacion,
  opcionesNivelesAtencion,
}) => {
  const tieneFiltrosActivos =
    Boolean(filtros.busqueda.trim()) ||
    Boolean(filtros.estatusOperacion) ||
    Boolean(filtros.nivelAtencion) ||
    Boolean(filtros.tipoEstablecimiento) ||
    Boolean(filtros.entidad) ||
    Boolean(filtros.institucion) ||
    filtros.soloActivos !== 'todos';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-2xs">
      {/* Search Bar & Quick Counters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filtros.busqueda}
            onChange={(e) => onChangeFiltros({ busqueda: e.target.value })}
            placeholder="Buscar por CLUES, nombre de unidad, institución, entidad, municipio o localidad..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2340] transition-all"
          />
          {filtros.busqueda && (
            <button
              onClick={() => onChangeFiltros({ busqueda: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
            >
              ✕
            </button>
          )}
        </div>

        {/* Action Controls & Clear Button */}
        <div className="flex items-center gap-2">
          {tieneFiltrosActivos && (
            <button
              onClick={onLimpiarFiltros}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar filtros</span>
            </button>
          )}

          <div className="px-3 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-800/50 text-xs text-[#0B2340] dark:text-sky-300 font-bold flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            <span>
              {totalFiltrados} de {totalGlobal} CLUES
            </span>
          </div>
        </div>
      </div>

      {/* Dropdown Filters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 pt-1">
        {/* Entidad */}
        <div>
          <label className="block text-[10.5px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            Entidad Federativa
          </label>
          <select
            value={filtros.entidad}
            onChange={(e) => onChangeFiltros({ entidad: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
          >
            <option value="">Todas las entidades</option>
            {opcionesEntidades.map((ent) => (
              <option key={ent} value={ent}>
                {ent}
              </option>
            ))}
          </select>
        </div>

        {/* Institución */}
        <div>
          <label className="block text-[10.5px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            Institución
          </label>
          <select
            value={filtros.institucion}
            onChange={(e) => onChangeFiltros({ institucion: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
          >
            <option value="">Todas las instituciones</option>
            {opcionesInstituciones.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>
        </div>

        {/* Estatus Operación */}
        <div>
          <label className="block text-[10.5px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            Estatus Operación
          </label>
          <select
            value={filtros.estatusOperacion}
            onChange={(e) => onChangeFiltros({ estatusOperacion: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
          >
            <option value="">Todos los estatus</option>
            {opcionesEstatusOperacion.map((est) => (
              <option key={est} value={est}>
                {est}
              </option>
            ))}
          </select>
        </div>

        {/* Nivel de Atención */}
        <div>
          <label className="block text-[10.5px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            Nivel de Atención
          </label>
          <select
            value={filtros.nivelAtencion}
            onChange={(e) => onChangeFiltros({ nivelAtencion: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
          >
            <option value="">Todos los niveles</option>
            {opcionesNivelesAtencion.map((niv) => (
              <option key={niv} value={niv}>
                {niv}
              </option>
            ))}
          </select>
        </div>

        {/* Tipo Establecimiento */}
        <div>
          <label className="block text-[10.5px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            Tipo Establecimiento
          </label>
          <select
            value={filtros.tipoEstablecimiento}
            onChange={(e) => onChangeFiltros({ tipoEstablecimiento: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
          >
            <option value="">Todos los tipos</option>
            {opcionesTiposEstablecimiento.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
        </div>

        {/* Estado Registro (Activo/Inactivo) */}
        <div>
          <label className="block text-[10.5px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            Estado Registro
          </label>
          <select
            value={String(filtros.soloActivos)}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'true') onChangeFiltros({ soloActivos: true });
              else if (val === 'false') onChangeFiltros({ soloActivos: false });
              else onChangeFiltros({ soloActivos: 'todos' });
            }}
            className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[#0B2340] focus:outline-none"
          >
            <option value="true">Solo Registros Activos</option>
            <option value="false">Solo Desactivados</option>
            <option value="todos">Todos (Activos e Inactivos)</option>
          </select>
        </div>
      </div>
    </div>
  );
};
