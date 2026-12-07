/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, AlertTriangle, CheckCircle2, Truck } from 'lucide-react';
import { DespachoEnvio, IncidenciaEnvio } from '../../../types/envios';
import { KpiGrid } from '../../../components/siil/ui';

interface EntregasKpiCardsProps {
  enviosDespachados: DespachoEnvio[];
  incidencias?: IncidenciaEnvio[];
  estadoFiltroActivo?: string;
  onSeleccionarFiltro?: (estado: string) => void;
}

export const EntregasKpiCards: React.FC<EntregasKpiCardsProps> = ({
  enviosDespachados,
  incidencias = [],
  estadoFiltroActivo,
  onSeleccionarFiltro,
}) => {
  // 1. Total despachos confirmados
  const totalDespachados = enviosDespachados.length;

  // 2. Pendientes de recepción en destino (En movimiento / En tránsito)
  const enTransitoCount = enviosDespachados.filter(
    (e) => e.etapaActual === 'En movimiento' || e.etapaActual === 'Revisado por Logística'
  ).length;

  // 3. Con incidencias logísticas registradas
  const incidenciasCount = incidencias.filter(
    (i) => i.estado !== 'Resuelta' && enviosDespachados.some((e) => e.solicitudId === i.solicitudId)
  ).length;

  // 4. Entregados (únicamente si existe confirmación real de recepción)
  const entregadosCount = enviosDespachados.filter((e) => e.etapaActual === 'Entregado').length;

  const seleccionar = (filtro: string) => () => onSeleccionarFiltro && onSeleccionarFiltro(filtro);

  return (
    <KpiGrid
      items={[
        { key: 'todos', titulo: 'Despachos Confirmados', nota: 'Envíos en proceso', valor: totalDespachados, icon: Truck, tono: 'azul', activo: !estadoFiltroActivo, onClick: seleccionar('') },
        { key: 'transito', titulo: 'Pendientes de Recepción', nota: 'En tránsito hacia destino', valor: enTransitoCount, icon: Clock, tono: 'ambar', activo: estadoFiltroActivo === 'En movimiento', onClick: seleccionar('En movimiento') },
        { key: 'incidencia', titulo: 'Con Incidencias', nota: 'Observaciones registradas', valor: incidenciasCount, icon: AlertTriangle, tono: 'rojo', activo: estadoFiltroActivo === 'Incidencia', onClick: seleccionar('Incidencia') },
        { key: 'entregado', titulo: 'Recepciones Confirmadas', nota: 'Confirmación de acuse', valor: entregadosCount, icon: CheckCircle2, tono: 'verde', activo: estadoFiltroActivo === 'Entregado', onClick: seleccionar('Entregado') },
      ]}
    />
  );
};
