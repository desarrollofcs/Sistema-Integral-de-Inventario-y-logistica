/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, Eye, CheckCircle2, CheckCheck, RotateCcw, XCircle, FileCheck2 } from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { KpiGrid, Tono } from '../../../components/siil/ui';
import type { LucideIcon } from 'lucide-react';

interface ValidacionKpiCardsProps {
  solicitudesRecibidas: Solicitud[];
  estadoFiltroActivo: string;
  onSeleccionarEstado: (estado: string) => void;
}

export const ValidacionKpiCards: React.FC<ValidacionKpiCardsProps> = ({
  solicitudesRecibidas,
  estadoFiltroActivo,
  onSeleccionarEstado,
}) => {
  // Excluir borradores estrictamente
  const validables = solicitudesRecibidas.filter((s) => s.estado !== 'Borrador');
  const contar = (estado: string) => validables.filter((s) => s.estado === estado).length;

  const tarjetas: [string, string, number, string, LucideIcon, Tono][] = [
    ['', 'Total recibidas', validables.length, 'Clic para mostrar todas', FileCheck2, 'azul'],
    ['Pendiente de validación', 'Pendientes', contar('Pendiente de validación'), 'Por revisar por Logística', Clock, 'ambar'],
    ['En revisión', 'En revisión', contar('En revisión'), 'Dictamen en proceso', Eye, 'azul'],
    ['Autorizada', 'Autorizadas (100%)', contar('Autorizada'), 'Aprobadas completas', CheckCircle2, 'verde'],
    ['Autorizada parcialmente', 'Autorizadas parcial', contar('Autorizada parcialmente'), 'Con ajuste de cantidad', CheckCheck, 'verde'],
    ['Requiere ajuste', 'Requieren ajuste', contar('Requiere ajuste'), 'Devueltas a solicitante', RotateCcw, 'ambar'],
    ['Rechazada', 'Rechazadas', contar('Rechazada'), 'Dictamen negativo', XCircle, 'rojo'],
  ];

  return (
    <KpiGrid
      columnas={7}
      items={tarjetas.map(([id, titulo, valor, nota, icon, tono]) => {
        const activo = estadoFiltroActivo === id;
        return {
          key: id || 'TODOS',
          titulo,
          valor,
          nota: activo ? (id ? '✓ Filtrado activo' : '✓ Mostrando todas') : nota,
          icon,
          tono,
          activo,
          onClick: () => onSeleccionarEstado(id),
        };
      })}
    />
  );
};
