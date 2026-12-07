/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, CheckCircle, Truck, AlertTriangle, Boxes } from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { OrdenPreparacion, DespachoEnvio, IncidenciaEnvio } from '../../../types/envios';
import { KpiGrid } from '../../../components/siil/ui';

interface EnviosKpiCardsProps {
  solicitudesAutorizadas: Solicitud[];
  ordenes: OrdenPreparacion[];
  envios: DespachoEnvio[];
  incidencias: IncidenciaEnvio[];
  filtroEstadoActivo?: string;
  onSeleccionarFiltroEstado?: (estado: string) => void;
}

export const EnviosKpiCards: React.FC<EnviosKpiCardsProps> = ({
  solicitudesAutorizadas,
  ordenes,
  envios,
  incidencias,
  filtroEstadoActivo,
  onSeleccionarFiltroEstado,
}) => {
  // Cantidad de solicitudes autorizadas que aún no tienen orden iniciada
  const pendientesIniciar = solicitudesAutorizadas.filter(
    (s) => !ordenes.some((o) => o.solicitudId === s.id && o.estado !== 'Cancelada')
  ).length;

  // Órdenes en preparación o empaquetadas
  const enPreparacionCount = ordenes.filter(
    (o) => o.estado === 'En preparación' || o.estado === 'Empaquetada' || o.estado === 'Pendiente'
  ).length;

  // Órdenes revisadas listas para despacho
  const listasDespachoCount = ordenes.filter((o) => o.estado === 'Revisada').length;

  // Envíos en tránsito (Etapa 3 - En movimiento)
  const enTransitoCount = envios.filter((e) => e.etapaActual === 'En movimiento').length;

  // Incidencias abiertas o pendientes
  const incidenciasCount = incidencias.filter((i) => i.estado !== 'Resuelta').length;

  const item = (key: string) => ({
    key,
    activo: filtroEstadoActivo === key,
    onClick: () => onSeleccionarFiltroEstado && onSeleccionarFiltroEstado(key),
  });

  return (
    <KpiGrid
      columnas={5}
      items={[
        { ...item('pendientes'), titulo: 'Pendientes de Preparación', nota: 'Solicitudes autorizadas sin orden', valor: pendientesIniciar, icon: Clock, tono: 'ambar' },
        { ...item('en_preparacion'), titulo: 'En Preparación / Empaque', nota: 'Órdenes en surtido o empaquetado', valor: enPreparacionCount, icon: Boxes, tono: 'azul' },
        { ...item('listas'), titulo: 'Listas para Despacho', nota: 'Revisión logística conforme', valor: listasDespachoCount, icon: CheckCircle, tono: 'verde' },
        { ...item('en_transito'), titulo: 'Envíos en Tránsito', nota: 'Despachos confirmados en movimiento', valor: enTransitoCount, icon: Truck, tono: 'neutro' },
        { ...item('incidencias'), titulo: 'Incidencias Logísticas', nota: 'Observaciones pendientes', valor: incidenciasCount, icon: AlertTriangle, tono: 'rojo' },
      ]}
    />
  );
};
