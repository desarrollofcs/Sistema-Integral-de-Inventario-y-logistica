/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Building2, CheckCircle2, XCircle, Activity } from 'lucide-react';
import { EstadisticasClues } from '../../../types/clues';
import { KpiTile, TARJETA, TONOS } from '../../../components/catalogo/CatalogUI';

interface CluesKpiCardsProps {
  estadisticas: EstadisticasClues;
  filtroEstatusActivo: string;
  onSeleccionarEstatus: (estatus: string) => void;
}

export const CluesKpiCards: React.FC<CluesKpiCardsProps> = ({
  estadisticas,
  filtroEstatusActivo,
  onSeleccionarEstatus,
}) => {
  const pctOperacion = estadisticas.total > 0 ? Math.round((estadisticas.enOperacion / estadisticas.total) * 100) : 0;
  const niveles = [
    { label: '1er Nivel', valor: estadisticas.primerNivel },
    { label: '2do Nivel', valor: estadisticas.segundoNivel },
    { label: '3er Nivel', valor: estadisticas.tercerNivel },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiTile
        icon={Building2}
        tono="blue"
        valor={estadisticas.total}
        label={`Total CLUES · ${estadisticas.activos} activos en catálogo`}
        nota={`${estadisticas.entidadesUnicas} Entidades`}
        activo={filtroEstatusActivo === ''}
        onClick={() => onSeleccionarEstatus('')}
      />
      <KpiTile
        icon={CheckCircle2}
        tono="teal"
        valor={estadisticas.enOperacion}
        label="En operación · Establecimientos de salud operativos"
        nota={`${pctOperacion}% del total`}
        activo={filtroEstatusActivo === 'EN OPERACIÓN'}
        onClick={() => onSeleccionarEstatus(filtroEstatusActivo === 'EN OPERACIÓN' ? '' : 'EN OPERACIÓN')}
      />
      <div className={`${TARJETA} p-5`}>
        <div className="flex items-center justify-between">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${TONOS.violet}`}>
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xs font-bold text-[#4A5D70] dark:text-white/62">Niveles de atención</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {niveles.map((n) => (
            <div key={n.label} className="rounded-xl bg-[#F7FAFC] p-2 text-center dark:bg-white/[0.06]">
              <div className="siil-display text-xl text-[#0E2A47] dark:text-white">{n.valor}</div>
              <div className="mt-0.5 text-[11px] text-[#4A5D70] dark:text-white/62">{n.label}</div>
            </div>
          ))}
        </div>
      </div>
      <KpiTile
        icon={XCircle}
        tono="red"
        valor={estadisticas.fueraOperacion}
        label="Fuera de operación · Requieren revisión o reactivación"
        nota={`${estadisticas.inactivos} deshabilitados`}
        activo={filtroEstatusActivo === 'FUERA DE OPERACIÓN'}
        onClick={() => onSeleccionarEstatus(filtroEstatusActivo === 'FUERA DE OPERACIÓN' ? '' : 'FUERA DE OPERACIÓN')}
      />
    </div>
  );
};
